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

local function normalizeHotbar(slots, items, useDefaults)
    local owned, reserved, used = {}, {}, {}
    local updated = {}

    for i = 1, #items do
        local item = items[i]

        if item.count > 0 then
            owned[Inventory.itemKey(item.type, item.name)] = true
        end
    end

    for i = 1, 5 do
        local key = slots[tostring(i)]

        if type(key) == 'string' and owned[key] then
            reserved[key] = true
        end
    end

    for i = 1, 5 do
        local slot = tostring(i)
        local key = slots[slot]

        if key == nil and useDefaults then
            for j = 1, #items do
                local item = items[j]
                local candidate = Inventory.itemKey(item.type, item.name)

                if item.slot == i - 1 and item.count > 0 and not reserved[candidate] then
                    key = candidate
                    break
                end
            end
        end

        if type(key) == 'string' and owned[key] and not used[key] then
            updated[slot] = key
            used[key] = true
        else
            updated[slot] = false
        end
    end

    return updated
end

local function storeHotbar(updated)
    local changed = false

    for key, value in pairs(updated) do
        if hotbarMap[key] ~= value then
            changed = true
            break
        end
    end

    for key in pairs(hotbarMap) do
        if updated[key] == nil then
            changed = true
            break
        end
    end

    hotbarMap = updated

    if changed then
        SetResourceKvp('esx_inventory:hotbar', json.encode(hotbarMap))
    end
end

function Inventory.reconcileHotbar(items)
    storeHotbar(normalizeHotbar(hotbarMap, items, true))
    return hotbarMap
end

function Inventory.clearHotbarItem(itemType, name)
    local removed = Inventory.itemKey(itemType, name)
    local updated = {}

    for slot, key in pairs(hotbarMap) do
        updated[slot] = key ~= removed and key or false
    end

    storeHotbar(updated)
end

function Inventory.getHotbarMap(items)
    return Inventory.reconcileHotbar(items or Inventory.buildItems())
end

function Inventory.saveHotbarMap(slots)
    storeHotbar(normalizeHotbar(slots, Inventory.buildItems(), false))
end

function Inventory.getHotbarItem(index)
    local items = Inventory.buildItems()
    local key = hotbarMap[tostring(index)]

    if not key then
        return nil
    end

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
