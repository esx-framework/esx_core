-- SPDX-License-Identifier: GPL-3.0-only
-- Copyright (C) 2022-2026 ESX Framework

if not ESXInventory then
    return
end

local function viewSettings(player)
    local policy = Config.InventoryMode
    local allowed = policy == 'radial' and { 'radial' }
        or policy == 'grid' and { 'grid' }
        or { 'radial', 'grid' }
    local preferred = player.getMeta().inventoryView
    local default = Config.DefaultInventoryMode == 'grid' and 'grid' or 'radial'
    local mode = allowed[1]

    if #allowed == 2 then
        mode = (preferred == 'radial' or preferred == 'grid') and preferred or default
    end

    return { allowed = allowed, mode = mode, baseMaxWeight = ESX.GetConfig().MaxWeight or 0 }
end

ESX.RegisterServerCallback('esx_inventory:viewSettings', function(source, cb, requested)
    local player = ESX.GetPlayerFromId(source)

    if not player then
        return cb(false)
    end

    local settings = viewSettings(player)

    if requested == 'radial' or requested == 'grid' then
        for i = 1, #settings.allowed do
            if settings.allowed[i] == requested then
                if player.getMeta().inventoryView ~= requested then
                    player.setMeta('inventoryView', requested)
                end
                settings.mode = requested
                break
            end
        end
    end

    cb(settings)
end)
