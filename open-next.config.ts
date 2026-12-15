// Cấu hình OpenNext cho phương án dự phòng Cloudflare Workers.
// Web không dùng ISR: trang tĩnh (pháp lý) đọc thẳng từ static assets, không cần R2.
import { defineCloudflareConfig } from '@opennextjs/cloudflare';
import staticAssetsIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache';

export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true
});
