-- SPDX-License-Identifier: GPL-3.0-only
-- Copyright (C) 2022-2026 ESX Framework

local Inventory = ESXInventory

if not Inventory then
    return
end

local uiReady = false
local opening = false
local openGeneration = 0
Inventory.viewMode = Config.DefaultInventoryMode == 'grid' and 'grid' or 'radial'
Inventory.baseMaxWeight = 0 -- Supplied by the server alongside the allowed views.

local function applySettings(settings)
    if type(settings) ~= 'table' then
        return false
    end
    Inventory.viewMode = settings.mode
    Inventory.baseMaxWeight = settings.baseMaxWeight or Inventory.baseMaxWeight
    xLib.nui.send({ action = 'viewConfig', viewConfig = settings })
    return true
end

function Inventory.useItem(itemType, name)
    if not ESX.PlayerLoaded then
        return false
    end

    if ESX.PlayerData.dead or type(name) ~= 'string' then
        return false
    end

    local item = Inventory.getOwnedItem(itemType, name)

    if not item then
        return false
    end

    if itemType == 'item_standard' then
        if item.count > 0 and item.usable then
            TriggerServerEvent('esx:useItem', name)
            return true
        end
    elseif itemType == 'item_weapon' then
        local ped = PlayerPedId()
        local weaponHash = joaat(name)

        if not HasPedGotWeapon(ped, weaponHash, false) then
            return false
        end

        local selected = GetSelectedPedWeapon(ped)
        local target = selected == weaponHash and joaat('WEAPON_UNARMED') or weaponHash

        SetCurrentPedWeapon(ped, target, true)
        return true
    end

    return false
end

---@return nil
function Inventory.pushState()
    local items = Inventory.buildItems()

    xLib.nui.send({
        action = 'state',
        items = items,
        slotCount = Inventory.computeSlotCount(items),
        maxWeight = ESX.PlayerData.maxWeight or 0,
        storage = Inventory.currentStorage,
        baseSlotCount = Config.PlayerSlots,
        baseMaxWeight = Inventory.baseMaxWeight,
        backpackSlots = Config.BackpackSlots or 4,
        hotbar = Inventory.getHotbarMap(items),
    })
end

---@return nil
function Inventory.open(settingsOnly)
    if
        Inventory.isOpen
        or opening
        or not uiReady
        or not ESX.PlayerLoaded
        or ESX.PlayerData.dead
        or IsPauseMenuActive()
    then
        return false
    end

    opening = true
    Inventory.isOpening = true
    openGeneration = openGeneration + 1
    local generation = openGeneration
    local playerData = ESX.PlayerData
    ESX.TriggerServerCallback('esx_inventory:viewSettings', function(settings)
        if not opening or generation ~= openGeneration then
            return
        end
        opening = false
        Inventory.isOpening = false
        if
            ESX.PlayerData ~= playerData
            or not ESX.PlayerLoaded
            or ESX.PlayerData.dead
            or IsPauseMenuActive()
            or not applySettings(settings)
        then
            if Inventory.currentStorage then
                Inventory.currentStorage = nil
                TriggerServerEvent('esx_inventory:storageClosed')
            end
            return
        end
        Inventory.isOpen = true

        xLib.nui.send({
            action = settingsOnly == true and 'settings' or 'open',
            locale = Inventory.buildLocale(),
            theme = Inventory.buildTheme(),
            hotbarSlots = Inventory.viewMode == 'radial' and 8 or 5,
            iconConfig = Inventory.buildIconConfig(),
        })
        Inventory.pushState()
        xLib.nui.focus(true, true)
    end)
    SetTimeout(10000, function()
        if opening and generation == openGeneration then
            Inventory.close(false)
        end
    end)
    return true
end

---@param fromNui boolean?
---@return nil
function Inventory.close(fromNui)
    local wasOpening = opening
    opening = false
    Inventory.isOpening = false
    openGeneration = openGeneration + 1
    if not Inventory.isOpen and not wasOpening then
        return
    end

    Inventory.isOpen = false

    local hadStorage = Inventory.currentStorage ~= nil

    Inventory.currentStorage = nil

    xLib.nui.focus(false, false)

    if not fromNui then
        xLib.nui.send({ action = 'close' })
    end

    if hadStorage then
        TriggerServerEvent('esx_inventory:storageClosed')
    end
end

exports('ShowInventory', Inventory.open)

function Inventory.openSettings()
    if Inventory.isOpen or Inventory.isOpening then
        Inventory.close(false)
    end
    return Inventory.open(true)
end

xLib.nui.register('ready', function()
    uiReady = true

    xLib.nui.send({
        action = 'iconConfig',
        iconConfig = Inventory.buildIconConfig(),
        locale = Inventory.buildLocale(),
    })
    if ESX.PlayerLoaded then
        ESX.TriggerServerCallback('esx_inventory:viewSettings', applySettings)
    end

    if Inventory.isOpen then
        Inventory.close(true)
    end

    return {}
end)

xLib.nui.register('setView', function(data, reply)
    if type(data) ~= 'table' or (data.mode ~= 'radial' and data.mode ~= 'grid') then
        return reply(false)
    end
    ESX.TriggerServerCallback('esx_inventory:viewSettings', function(settings)
        applySettings(settings)
        reply(settings)
    end, data.mode)
    return xLib.nui.defer
end)

xLib.nui.register('saveHotbar', function(data)
    if type(data) == 'table' and type(data.slots) == 'table' then
        Inventory.saveHotbarMap(data.slots)
    end
    return {}
end)

RegisterNetEvent('esx:playerLoaded', function()
    ESX.TriggerServerCallback('esx_inventory:viewSettings', applySettings)
end)

RegisterNetEvent('esx:onPlayerLogout', function()
    Inventory.close(false)
end)

xLib.nui.register('close', function()
    if Inventory.isOpen then
        Inventory.close(true)
    else
        xLib.nui.focus(false, false)
    end

    return {}
end)

xLib.nui.register('saveSlots', function(data, reply)
    reply({})

    if type(data) ~= 'table' or type(data.slots) ~= 'table' then
        return xLib.nui.defer
    end

    for key, slot in pairs(data.slots) do
        if type(key) == 'string' and type(slot) == 'number' and slot >= 0 then
            Inventory.setSlot(key, math.floor(slot))
        end
    end

    Inventory.saveSlotMap()
    return xLib.nui.defer
end)

xLib.nui.register('useItem', function(data, reply)
    reply({})

    if type(data) ~= 'table' then
        return xLib.nui.defer
    end

    Inventory.useItem(data.type, data.name)
    return xLib.nui.defer
end)

xLib.nui.register('giveItem', function(data, reply)
    reply({})

    if
        type(data) ~= 'table'
        or type(data.name) ~= 'string'
        or not Inventory.ITEM_TYPES[data.type]
    then
        return xLib.nui.defer
    end

    local target = tonumber(data.target)
    local count = tonumber(data.count)

    if not target or not count or count < 1 then
        return xLib.nui.defer
    end

    TriggerServerEvent(
        'esx:giveInventoryItem',
        math.floor(target),
        data.type,
        data.name,
        math.floor(count)
    )
    return xLib.nui.defer
end)

xLib.nui.register('giveAmmo', function(data, reply)
    reply({})

    if type(data) ~= 'table' or type(data.name) ~= 'string' then
        return xLib.nui.defer
    end

    local target = tonumber(data.target)
    local count = tonumber(data.count)

    if not target or not count or count < 1 then
        return xLib.nui.defer
    end

    count = math.floor(count)

    if count > GetAmmoInPedWeapon(PlayerPedId(), joaat(data.name)) then
        ESX.ShowNotification(TranslateCap('noammo'))
        return xLib.nui.defer
    end

    TriggerServerEvent('esx:giveInventoryItem', math.floor(target), 'item_ammo', data.name, count)
    return xLib.nui.defer
end)

xLib.nui.register('dropItem', function(data, reply)
    reply({})

    if
        type(data) ~= 'table'
        or type(data.name) ~= 'string'
        or not Inventory.ITEM_TYPES[data.type]
    then
        return xLib.nui.defer
    end

    local count = tonumber(data.count)

    if not count or count < 1 then
        return xLib.nui.defer
    end

    TriggerServerEvent('esx:removeInventoryItem', data.type, data.name, math.floor(count))
    return xLib.nui.defer
end)

xLib.nui.register('getNearbyPlayers', function()
    local players = {}
    local myId = PlayerId()
    local myCoords = GetEntityCoords(PlayerPedId())

    for _, playerId in ipairs(GetActivePlayers()) do
        local ped = GetPlayerPed(playerId)

        if playerId ~= myId and ped ~= 0 then
            local distance = #(myCoords - GetEntityCoords(ped))

            if distance <= Config.NearbyPlayerDistance then
                players[#players + 1] = {
                    id = GetPlayerServerId(playerId),
                    name = GetPlayerName(playerId),
                    distance = math.floor(distance * 10) / 10,
                }
            end
        end
    end

    table.sort(players, function(a, b)
        return a.distance < b.distance
    end)

    return players
end)

xLib.nui.register('storagePut', function(data, reply)
    reply({})

    if
        not Inventory.currentStorage
        or type(data) ~= 'table'
        or type(data.name) ~= 'string'
        or data.type ~= 'item_standard'
    then
        return xLib.nui.defer
    end

    local count = tonumber(data.count)

    if not count or count < 1 then
        return xLib.nui.defer
    end

    TriggerServerEvent('esx_inventory:storagePut', data.name, math.floor(count))
    return xLib.nui.defer
end)

xLib.nui.register('storageTake', function(data, reply)
    reply({})

    if not Inventory.currentStorage or type(data) ~= 'table' or type(data.name) ~= 'string' then
        return xLib.nui.defer
    end

    local count = tonumber(data.count)

    if not count or count < 1 then
        return xLib.nui.defer
    end

    TriggerServerEvent('esx_inventory:storageTake', data.name, math.floor(count))
    return xLib.nui.defer
end)

xLib.nui.register('uiError', function(data, reply)
    reply({})
    print('^1[esx_inventory:ui]^7', json.encode(data or {}))
    return xLib.nui.defer
end)
