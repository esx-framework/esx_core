-- SPDX-License-Identifier: GPL-3.0-only
-- Copyright (C) 2022-2026 ESX Framework

local Inventory = ESXInventory

if not Inventory then
    return
end

local SLOT_KVP <const> = 'esx_inventory:slots'
local slotMap = {} ---@type table<string, number>
local slotsChanged = false
local hotbarMap = {}

do
    local stored = GetResourceKvpString('esx_inventory:hotbar')
    local ok, decoded = pcall(json.decode, stored or '{}')
    if ok and type(decoded) == 'table' then
        hotbarMap = decoded
    end
end

function Inventory.getHotbarMap()
    return hotbarMap
end

function Inventory.saveHotbarMap(slots)
    local updated = {}
    for i = 1, 5 do
        local key = slots[tostring(i)]
        if type(key) == 'string' and #key < 160 then
            updated[tostring(i)] = key
        end
    end
    hotbarMap = updated
    SetResourceKvp('esx_inventory:hotbar', json.encode(hotbarMap))
end

function Inventory.getHotbarItem(index)
    local key = hotbarMap[tostring(index)]
    if not key then
        return Inventory.getItemInSlot(index - 1)
    end
    local items = Inventory.buildItems()
    for i = 1, #items do
        if Inventory.itemKey(items[i].type, items[i].name) == key then
            return items[i]
        end
    end
end

do
    local stored = GetResourceKvpString(SLOT_KVP)

    if stored then
        local decoded = json.decode(stored)

        if type(decoded) == 'table' then
            slotMap = decoded
        end
    end
end

---@param itemType string
---@param name string
---@return string
function Inventory.itemKey(itemType, name)
    return itemType .. ':' .. name
end

function Inventory.saveSlotMap()
    if not slotsChanged then
        return
    end

    SetResourceKvp(SLOT_KVP, json.encode(slotMap))
    slotsChanged = false
end

---@param key string
---@return number?
function Inventory.getSlot(key)
    return slotMap[key]
end

---@param key string
---@param slot number
function Inventory.setSlot(key, slot)
    if slotMap[key] == slot then
        return
    end

    slotMap[key] = slot
    slotsChanged = true

    if Inventory.invalidateItems then
        Inventory.invalidateItems()
    end
end

---@param items NuiInventoryItem[]
function Inventory.assignSlots(items)
    local used = {}

    for i = 1, #items do
        local item = items[i]
        local slot = slotMap[Inventory.itemKey(item.type, item.name)]

        if slot and not used[slot] then
            item.slot = slot
            used[slot] = true
        end
    end

    local nextFree = 0

    for i = 1, #items do
        local item = items[i]

        if not item.slot then
            while used[nextFree] do
                nextFree += 1
            end

            item.slot = nextFree
            used[nextFree] = true
            Inventory.setSlot(Inventory.itemKey(item.type, item.name), nextFree)
        end
    end
end
