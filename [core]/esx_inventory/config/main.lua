-- SPDX-License-Identifier: GPL-3.0-only
-- Copyright (C) 2022-2026 ESX Framework

Config = {
    Locale = GetConvar('esx:locale', 'en'),
    PlayerSlots = 25,
    HotbarSlots = 5,
    -- Server policy: 'radial', 'grid' or 'both'. Player preference is saved in ESX metadata.
    InventoryMode = 'both',
    DefaultInventoryMode = 'radial',
    SettingsCommand = 'inventarioconfig', -- Opens the inventory appearance preferences.
    BackpackSlots = 4, -- Visual compartments of the existing ESX inventory, not extra items/weight.
    ItemImageUrl = 'nui://esx_inventory/web/images/%s.png',
    -- Packs: default, photoreal, artwork, outline, minimal, monochrome, pixel, neon, retro. Use local for local images.
    ItemIconPack = 'default',
    AllowPlayerIconPack = true,
    -- ESX names that differ from the catalog (weapons are lowercased).
    ItemIconAliases = {
        water = 'water_bottle',
        money = 'cash',
        black_money = 'cash_roll',
        fixkit = 'repairkit',
        fixadvkit = 'advancedrepairkit',
        medikit = 'medkit',
    },
    -- Per-item images take precedence over packs, e.g. bread = 'nui://esx_inventory/web/images/custom_bread.png'.
    ItemIconOverrides = {},
    NearbyPlayerDistance = 3.0,
    StorageBurst = 5,
    StorageRefillInterval = 1000,
}
