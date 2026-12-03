-- SPDX-License-Identifier: GPL-3.0-only
-- Copyright (C) 2022-2026 ESX Framework

local Debugging = {}

function Debugging.Register()
    if not Config.EnableDebugging then
        return
    end

    ESX.RegisterCommand('xPlayerGetFirstName', 'user', function(xPlayer)
        if xPlayer and xPlayer.get('firstName') then
            xPlayer.showNotification(TranslateCap('return_debug_xPlayer_get_first_name', xPlayer.get('firstName')), nil, nil, 'Identity')
        else
            xPlayer.showNotification(TranslateCap('error_debug_xPlayer_get_first_name'), 'error', nil, 'Identity')
        end
    end, false, { help = TranslateCap('debug_xPlayer_get_first_name') })

    ESX.RegisterCommand('xPlayerGetLastName', 'user', function(xPlayer)
        if xPlayer and xPlayer.get('lastName') then
            xPlayer.showNotification(TranslateCap('return_debug_xPlayer_get_last_name', xPlayer.get('lastName')), nil, nil, 'Identity')
        else
            xPlayer.showNotification(TranslateCap('error_debug_xPlayer_get_last_name'), 'error', nil, 'Identity')
        end
    end, false, { help = TranslateCap('debug_xPlayer_get_last_name') })

    ESX.RegisterCommand('xPlayerGetFullName', 'user', function(xPlayer)
        if xPlayer and xPlayer.getName() then
            xPlayer.showNotification(TranslateCap('return_debug_xPlayer_get_full_name', xPlayer.getName()), nil, nil, 'Identity')
        else
            xPlayer.showNotification(TranslateCap('error_debug_xPlayer_get_full_name'), 'error', nil, 'Identity')
        end
    end, false, { help = TranslateCap('debug_xPlayer_get_full_name') })

    ESX.RegisterCommand('xPlayerGetSex', 'user', function(xPlayer)
        if xPlayer and xPlayer.get('sex') then
            xPlayer.showNotification(TranslateCap('return_debug_xPlayer_get_sex', xPlayer.get('sex')), nil, nil, 'Identity')
        else
            xPlayer.showNotification(TranslateCap('error_debug_xPlayer_get_sex'), 'error', nil, 'Identity')
        end
    end, false, { help = TranslateCap('debug_xPlayer_get_sex') })

    ESX.RegisterCommand('xPlayerGetDOB', 'user', function(xPlayer)
        if xPlayer and xPlayer.get('dateofbirth') then
            xPlayer.showNotification(TranslateCap('return_debug_xPlayer_get_dob', xPlayer.get('dateofbirth')), nil, nil, 'Identity')
        else
            xPlayer.showNotification(TranslateCap('error_debug_xPlayer_get_dob'), 'error', nil, 'Identity')
        end
    end, false, { help = TranslateCap('debug_xPlayer_get_dob') })

    ESX.RegisterCommand('xPlayerGetHeight', 'user', function(xPlayer)
        if xPlayer and xPlayer.get('height') then
            xPlayer.showNotification(TranslateCap('return_debug_xPlayer_get_height', xPlayer.get('height')), nil, nil, 'Identity')
        else
            xPlayer.showNotification(TranslateCap('error_debug_xPlayer_get_height'), 'error', nil, 'Identity')
        end
    end, false, { help = TranslateCap('debug_xPlayer_get_height') })
end

IdentityModules.Debugging = Debugging
