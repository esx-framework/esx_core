-- SPDX-License-Identifier: GPL-3.0-only
-- Copyright (C) 2022-2026 ESX Framework


return {
    ['whitelist_title'] = 'Beyaz Liste',


    ['admin_only'] = 'Bu sunucu şu anda yalnızca yöneticilere açıktır.',
    ['not_whitelisted'] = 'Bu sunucunun izin listesinde değilsiniz.',
    ['discord_required'] = 'Sunucuya katılmak için Discord hesabınızın bağlı olması gerekir.',
    ['discord_role_required'] = 'Sunucuya katılmak için gerekli Discord rolüne sahip değilsiniz.',
    ['discord_server_required'] = 'Katılmak için Discord sunucumuzun üyesi olmanız gerekir.',
    ['discord_unavailable'] = 'Doğrulama şu anda kullanılamıyor. Lütfen biraz sonra tekrar deneyin.',
    ['verification_timeout'] = 'Doğrulama zaman aşımına uğradı. Lütfen tekrar deneyin.',
    ['verification_error'] = 'Doğrulama sırasında dahili bir hata oluştu. Lütfen tekrar deneyin.',


    ['checking_whitelist'] = 'İzin listesi kontrol ediliyor...',
    ['checking_discord_membership'] = 'Discord üyeliği kontrol ediliyor...',
    ['verifying_authorization'] = 'Yetkilendirme doğrulanıyor...',


    ['command_no_permission'] = 'Bu komutu kullanma izniniz yok.',
    ['command_usage'] = 'Kullanım: %s [%s|%s|%s|%s [%s]|%s <id>|%s <identifier> [type]|%s <identifier> [type]]',
    ['command_usage_test'] = 'Kullanım: %s %s <serverId>',
    ['command_usage_add'] = 'Kullanım: %s %s <identifier> [whitelist|admin_only|bypass]',
    ['command_usage_remove'] = 'Kullanım: %s %s <identifier> [whitelist|admin_only|bypass]',
    ['command_identifier_added'] = '%s, veritabanındaki %s listesine eklendi.',
    ['command_identifier_removed'] = '%s, veritabanındaki %s listesinden kaldırıldı.',
    ['command_invalid_identifier'] = 'Kimlik belirteci biçimi geçersiz: %s',
    ['panel_only_in_game'] = 'Panel yalnızca oyun içinden açılabilir.',
    ['runtime_reloaded'] = 'Çalışma zamanı yapılandırması ve önbellek veritabanından yeniden yüklendi.',
    ['runtime_reloaded_fallback'] = 'Çalışma zamanı yapılandırması yedeği geri yüklendi.',
    ['discord_cache_cleared'] = 'Discord doğrulama önbelleği temizlendi.',
    ['no_online_player'] = 'Sunucu kimliği %d olan çevrimiçi oyuncu yok.',
    ['player_left_before_check'] = 'Kontrol tamamlanmadan önce oyuncu sunucudan ayrıldı.',
    ['command_status'] = 'İzin listesi: %s | mod=%s (%s) | yalnızca-yönetici=%s',
    ['command_status_discord'] = 'Discord: %s | istek=%d önbellek isabeti=%d paylaşılan=%d hız sınırı=%d hata=%d',
    ['command_status_decisions'] = 'Kararlar: toplam=%d izin verilen=%d reddedilen=%d | yönetici önbelleği=%d kayıt',
    ['command_cache_stats'] = 'Discord önbelleği: %d kayıt | yönetici önbelleği: %d kayıt | kuyruk: %d (etkin %d)',
    ['command_test_result'] = '%s [%d] için test: %s | yöntem=%s | neden=%s | kimlik belirteci=%s',
    ['command_status_format'] = 'İzin listesi: %s | mod=%s (%s) | yalnızca-yönetici=%s',
}
