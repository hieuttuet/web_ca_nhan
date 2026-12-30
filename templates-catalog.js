/**
 * CENTRAL REGISTRY: DANH MỤC SỰ KIỆN & TEMPLATE QUÀ TẶNG CÁ NHÂN HÓA
 * Cấu trúc tách biệt theo từng Sự kiện (Category), mỗi sự kiện hỗ trợ mở rộng 6 - 10+ bộ Template độc lập.
 *
 * Cấu trúc thư mục phát triển từng bộ Template:
 * - templates/confess/<ten-bo-template>/index.html
 * - templates/anniversary/<ten-bo-template>/index.html
 * - templates/birthday/<ten-bo-template>/index.html
 * - templates/valentine/<ten-bo-template>/index.html
 * - templates/women/<ten-bo-template>/index.html
 * - templates/holiday/<ten-bo-template>/index.html
 */

const EVENT_CATEGORIES = [
  { id: 'hot', name: 'Mẫu Hot Trend', icon: '🔥', isHighlight: true },
  { id: 'confess', name: 'Tỏ Tình', icon: '💘' },
  { id: 'anniversary', name: 'Kỷ Niệm Yêu', icon: '💑' },
  { id: 'birthday', name: 'Sinh Nhật', icon: '🎂' },
  { id: 'valentine', name: 'Valentine', icon: '🌹' },
  { id: 'women', name: '8/3 & 20/10', icon: '🌸' },
  { id: 'mensday', name: '19/11', icon: '👔' },
  { id: 'holiday', name: 'Lễ Tết & Noel', icon: '🧧' }
];

// ============================================================================
// 1. SỰ KIỆN TỎ TÌNH (CONFESS) -> Thư mục: templates/confess/
// ============================================================================
const CONFESS_TEMPLATES = [
  {
    id: 'confess_polaroid_date_ticket_3d',
    category: 'confess',
    isHot: true,
    hotRank: 18,
    salesCount: 'Mới ra mắt',
    title: 'Chụp Ảnh Polaroid & Vé Hẹn Hò Tỏ Tình 3D',
    subtitle: 'Máy ảnh Polaroid hồng kem chụp ra tấm ảnh trống "còn thiếu em", thiệp mời đi hẹn hò kèm nút từ chối chạy trốn siêu lầy, mưa tim 3D "Yeay!", chọn lịch rảnh, 10 ý tưởng đi chơi và xuất Vé Hẹn Hò gửi lại!',
    badge: '📷💌 Hot Tỏ Tình Mới',
    price: 29000,
    oldPrice: 59000,
    engineUrl: 'templates/confess/polaroid-date-ticket-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #f7eedb 0%, #e59d98 52%, #985e2f 100%)',
    previewEmoji: '📷',
    features: ['Máy ảnh Polaroid & Thiệp nút chạy trốn', 'Mưa tim 3D & Lên lịch 10 hoạt động hẹn hò', 'Xuất ảnh Vé Hẹn Hò + Link gửi lại'],
    preset: {
      occasion: 'Tỏ Tình • Vé Hẹn Hò Polaroid 3D',
      theme: 'cream_polaroid'
    }
  },
  {
    id: 'confess_melting_ice_heart',
    category: 'confess',
    isHot: true,
    hotRank: 6,
    salesCount: 'Mới ra mắt',
    title: 'Trái Tim Băng Tan • Ánh Lửa Ấm Tình Yêu 3D',
    subtitle: 'Chạm hoặc kéo ngọn lửa nhỏ sưởi ấm khối băng pha lê 3D rạn nứt ánh cam-vàng, vỡ tan thành 22 mảnh băng & 4.800 hạt Trái Tim đỏ rực đập nhịp lub-dub cùng đàn Acoustic 66 BPM',
    badge: '🧊❤️ Trái Tim Băng Tan',
    price: 29000,
    oldPrice: 59000,
    engineUrl: 'templates/confess/melting-ice-heart/index.html',
    previewGradient: 'linear-gradient(135deg, #0c2340 0%, #9f1239 52%, #f97316 100%)',
    previewEmoji: '🧊',
    features: ['Khối băng tan & Lửa ấm 3D', '4.800 hạt Trái Tim đập nhịp', 'Nhạc Acoustic + Thiệp QR'],
    preset: {
      occasion: 'Tỏ Tình • Trái Tim Băng Tan',
      theme: 'ice_ember'
    }
  },
  {
    id: 'confess_red_thread_destiny',
    category: 'confess',
    isHot: true,
    hotRank: 7,
    salesCount: 'Mới ra mắt',
    title: 'Sợi Chỉ Đỏ Duyên Phận • Nút Thắt Vĩnh Cửu 3D',
    subtitle: 'Hai dải sáng Xanh Dương & Đỏ Thắm uốn lượn giao thoa dưới ánh trăng và 36 đèn trời, xoắn kép thắt Nút Thắt Vĩnh Cửu & morph 4.500 hạt thành Trái Tim 3D cùng bảng tên đôi lứa',
    badge: '🪢 Chỉ Đỏ Duyên Phận',
    price: 29000,
    oldPrice: 59000,
    engineUrl: 'templates/confess/red-thread-destiny/index.html',
    previewGradient: 'linear-gradient(135deg, #1b0510 0%, #9f1239 48%, #0284c7 100%)',
    previewEmoji: '🪢',
    features: ['Sợi chỉ đỏ & Xanh kết duyên 3D', '4.500 hạt Trái Tim & Bảng tên', 'Hòa tấu Đàn Tranh + Ảnh 3D'],
    preset: {
      occasion: 'Tỏ Tình • Sợi Chỉ Đỏ Duyên Phận',
      theme: 'crimson_azure'
    }
  },
  {
    id: 'confess_love_letter_bottle',
    category: 'confess',
    salesCount: 'Mới ra mắt',
    title: 'Thư Tình Trong Chai • Ánh Sáng Đại Dương 3D',
    subtitle: 'Chiếc chai thủy tinh phát sáng trôi dạt trên mặt biển đêm ánh trăng, bật nút chai vỡ òa thành lời tỏ tình hạt sao & khung ảnh kỷ niệm trên mặt sóng cùng tiếng sóng rì rào',
    badge: '🍾 Thư Tình Trong Chai',
    price: 29000,
    oldPrice: 59000,
    engineUrl: 'templates/confess/love-letter-bottle/index.html',
    previewGradient: 'linear-gradient(135deg, #041526 0%, #0d4b5c 52%, #2dd4bf 100%)',
    previewEmoji: '🍾',
    features: ['Chai thủy tinh trên biển đêm 3D', 'Bật nút chai vỡ òa lời tỏ tình', 'Tiếng sóng biển & Nhạc Chill'],
    preset: {
      occasion: 'Tỏ Tình • Thư Tình Trong Chai',
      theme: 'moonlit_teal'
    }
  },
  {
    id: 'confess_wish_meteor_shower',
    category: 'confess',
    salesCount: 'Mới ra mắt',
    title: 'Mưa Sao Băng Điều Ước • Hai Ngôi Sao Va Chạm',
    subtitle: 'Cơn mưa sao băng rực sáng trên đồi cỏ bông lau và đàn đom đóm lập lòe, dẫn tới khoảnh khắc 2 ngôi sao định mệnh va chạm vỡ òa thành lời tỏ tình & khung ảnh 3D',
    badge: '🌠 Sao Băng Tỏ Tình',
    price: 29000,
    oldPrice: 59000,
    engineUrl: 'templates/confess/wish-meteor-shower/index.html',
    previewGradient: 'linear-gradient(135deg, #071326 0%, #311042 52%, #ec4899 100%)',
    previewEmoji: '🌠',
    features: ['Đồi cỏ đom đóm & Mưa sao băng', '2 Ngôi sao va chạm tỏ tình 3D', 'Khung ảnh 3D & Nhạc Lofi êm dịu'],
    preset: {
      occasion: 'Tỏ Tình Dưới Mưa Sao Băng',
      theme: 'starlight_rose'
    }
  },
  {
    id: 'fireworks_confess',
    category: 'confess',
    salesCount: '3.4k+ đã tạo',
    title: 'Pháo Hoa Chốt Hạ: Làm Người Yêu Anh Nhé?',
    subtitle: 'Bắn 5 lượt pháo hoa liên tiếp kể câu chuyện tình yêu, kết thúc bằng cú nổ chốt hạ siêu đại bác "Làm người yêu anh nhé [Tên]?"',
    badge: '⚡ 5 Hồi Pháo Hoa',
    price: 19000,
    oldPrice: 39000,
    engineUrl: 'templates/confess/fireworks/index.html',
    previewGradient: 'linear-gradient(135deg, #090418 0%, #4c1d95 55%, #ec4899 100%)',
    previewEmoji: '🎆',
    features: ['5 hồi pháo hoa liên tiếp', 'Cú nổ chốt hạ siêu đại bác', 'Chống lóa & 60fps mượt mà'],
    preset: {
      occasion: 'Lời Tỏ Tình Dưới Pháo Hoa',
      theme: 'pink'
    }
  },
  {
    id: 'confess_cinema_proposal',
    category: 'confess',
    salesCount: 'Mới ra mắt',
    title: 'Rạp Phim Tỏ Tình • Suất Chiếu Dành Riêng 3D',
    subtitle: 'Bảng đèn rạp ghi tên người ấy, màn nhung kéo ra và bộ phim chiếu chính ảnh của hai bạn. Cảnh cuối là câu hỏi tỏ tình với nút "Không" biết chạy trốn',
    badge: '🎬 Tỏ Tình Viral',
    price: 29000,
    oldPrice: 49000,
    engineUrl: 'templates/confess/cinema-proposal-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #12040a 0%, #7a1030 50%, #2a0610 100%)',
    previewEmoji: '🎬',
    features: ['Ảnh của bạn chiếu trên màn rạp như phim thật', 'Câu hỏi cuối phim + nút "Không" chạy trốn', 'Bảng đèn tên riêng • Bắp rang • Bóng bay tim'],
    preset: {
      occasion: 'Tỏ Tình • Rạp Phim Tỏ Tình',
      theme: 'cinema'
    }
  },
  {
    id: 'confess_cat_courier',
    category: 'confess',
    salesCount: 'Mới ra mắt',
    title: 'Mèo Đưa Thư Tỏ Tình • Truyện Tương Tác 3D',
    subtitle: 'Người nhận đánh thức chú mèo, giúp mèo nhảy qua các mái nhà, chọn cho mèo ăn cá hay xoa đầu, rồi gõ cửa sổ nhận thư. Bấm "Không" thì mèo rơm rớm nước mắt năn nỉ',
    badge: '🐾 Truyện Tương Tác',
    price: 29000,
    oldPrice: 59000,
    engineUrl: 'templates/confess/cat-courier-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #120f2e 0%, #4a3576 55%, #e8559a 100%)',
    previewEmoji: '🐾',
    features: ['5 chương truyện, người nhận tự tay chơi', 'Đặt tên & chọn màu lông cho mèo', 'Ảnh phơi trên dây, treo trong phòng người ấy'],
    preset: {
      occasion: 'Tỏ Tình • Mèo Đưa Thư',
      theme: 'cat-courier'
    }
  }
];

// ============================================================================
// 2. SỰ KIỆN KỶ NIỆM YÊU (ANNIVERSARY) -> Thư mục: templates/anniversary/
// ============================================================================
const ANNIVERSARY_TEMPLATES = [
  {
    id: 'anniversary_love_matrix_heart_3d',
    category: 'anniversary',
    isHot: true,
    hotRank: 15,
    salesCount: 'Mới ra mắt',
    title: 'Ma Trận Tình Yêu & Trái Tim Kỷ Niệm 3D',
    subtitle: 'Mưa chữ LOVE tím lấp lánh đếm ngược 3-2-1 morphing dot-matrix thành "KỶ NIỆM • 1 NĂM • YÊU NHAU", bung tỏa thành bức tranh Trái Tim Ảnh 9×9, thẻ Polaroid viết tay & tờ thư giấy kem dán băng keo kỷ niệm',
    badge: '💜💌 Hot Kỷ Niệm Mới',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/anniversary/love-matrix-heart-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #0d0514 0%, #5b1846 52%, #f472b6 100%)',
    previewEmoji: '💜',
    features: ['Mưa ma trận LOVE & Chữ dot-matrix 3D', 'Trái tim ghép ảnh 9×9 + Polaroid nổi', 'Thư giấy rách mép + Dấu sáp & Tải 6 ảnh'],
    preset: {
      occasion: 'Kỷ Niệm Yêu • Ma Trận Tình Yêu 3D',
      theme: 'violet_wine'
    }
  },
  {
    id: 'anniversary_rose_heart_bloom_3d',
    category: 'anniversary',
    isHot: true,
    hotRank: 12,
    salesCount: 'Mới ra mắt',
    title: 'Đóa Hồng Nở Hoa & Vũ Trụ Kỷ Niệm 3D',
    subtitle: 'Trải nghiệm 5 chương lãng mạn: đóa hồng 3D hé nụ và bung nở, du hành vũ trụ câu chúc & ảnh Polaroid 3D, chạm giữ gom 2.600 hạt sáng thành Trái Tim pha lê rồi bùng nổ tới Trái Tim Hoa quay 6 kỷ niệm & 3 nhịp tim mở thư!',
    badge: '🌹 Mẫu 3D Mới',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/anniversary/rose-heart-bloom-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #5e3d52 0%, #9d4567 55%, #f5cfa0 100%)',
    previewEmoji: '🌹',
    features: ['Đóa hồng 3D bung nở cánh mượt mà', 'Vũ trụ chữ chúc 3D, Polaroid & Tim hạt sáng', 'Vòng quay 6 kỷ niệm & 3 nhịp tim mở thư'],
    preset: {
      occasion: 'Kỷ Niệm Yêu • Đóa Hồng Nở Hoa 3D',
      theme: 'mauve_rose'
    }
  },
  {
    id: 'anniversary_cosmic_photo_sphere',
    category: 'anniversary',
    salesCount: 'Mới ra mắt',
    title: 'Quả Cầu Ảnh Vũ Trụ 3D • Tâm Thư Kỷ Niệm',
    subtitle: 'Giữ để thắp sáng dải ngân hà, chữ hạt ánh sáng 3D biến hình thành Quả Cầu Ảnh 63 ô kỷ niệm, xoáy xoắn tới Phong Thư 3D & Tâm thư gõ chữ đầy cảm xúc',
    badge: '🪐 Mẫu 3D Mới',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/anniversary/cosmic-photo-sphere/index.html',
    previewGradient: 'linear-gradient(135deg, #24091b 0%, #701a5c 48%, #f472b6 100%)',
    previewEmoji: '🪐',
    features: ['Chữ hạt 3D sắc nét & Quả cầu 63 ảnh', 'Xoáy xoắn & Phong thư 3D tim bay', 'Tâm thư gõ chữ + Xoay 360° & Thiệp QR'],
    preset: {
      occasion: 'Kỷ Niệm Yêu • Quả Cầu Ảnh Vũ Trụ 3D',
      theme: 'rose-galaxy'
    }
  },
  {
    id: 'anniversary_star_hourglass_3d',
    category: 'anniversary',
    salesCount: 'Mới ra mắt',
    title: 'Đồng Hồ Cát Ánh Sáng 3D • Dòng Chảy Thời Gian',
    subtitle: 'Lật đồng hồ cát pha lê 3D dưới bầu trời sao & mặt hồ ánh trăng, đánh thức 4 quả cầu ký ức trước khi bụi sao xếp thành ngày kỷ niệm & khung ảnh 3D của hai bạn',
    badge: '⏳ Mẫu 3D Mới',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/anniversary/star-hourglass-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #090418 0%, #9d174d 50%, #fbbf24 100%)',
    previewEmoji: '⏳',
    features: ['Đồng hồ cát pha lê & Bụi sao 3D', '4 Quả cầu ký ức & Khung ảnh 3D', 'Bụi sao xếp ngày kỷ niệm + Nhạc'],
    preset: {
      occasion: 'Kỷ Niệm Yêu • Đồng Hồ Cát Ánh Sáng 3D',
      theme: 'rose_gold'
    }
  },
  {
    id: 'anniversary_love_tree_3d',
    category: 'anniversary',
    isHot: true,
    hotRank: 8,
    salesCount: 'Mới ra mắt',
    title: 'Cây Tình Yêu 3D • Đâm Chồi Nảy Lộc',
    subtitle: 'Mầm cây ánh sáng 3D sinh trưởng đâm chồi nở hoa anh đào, treo 6 chiếc đèn lồng kỷ niệm phát sáng lung linh dưới ánh trăng cùng tiếng Piano êm ái',
    badge: '🏮 Mẫu 3D Mới',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/anniversary/love-tree-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #090414 0%, #f43f5e 50%, #fde047 100%)',
    previewEmoji: '🏮',
    features: ['Cây hoa anh đào 3D nở hoa', '6 Đèn lồng & Mặt Trăng hiện ảnh', 'Nhạc Piano êm ái & Bảng tên 3D'],
    preset: {
      occasion: 'Kỷ Niệm Yêu • Cây Tình Yêu 3D',
      theme: 'emerald_gold'
    }
  },
  {
    id: 'anniversary_galaxy_flight',
    category: 'anniversary',
    salesCount: 'Mới ra mắt',
    title: 'Chuyến Bay Ngân Hà',
    subtitle: 'Dải Ngân Hà Kỷ Niệm • Khung ảnh Polaroid cặp đôi trôi lơ lửng, camera zoom chậm từng kỷ niệm & nhạc Lofi/Chillout',
    badge: '💑 Hot Kỷ Niệm Yêu',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/anniversary/galaxy-flight-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #16082e 0%, #5b1462 50%, #f472b6 100%)',
    previewEmoji: '🌌',
    features: ['Khung ảnh Polaroid 3D zoom chậm', 'Nhạc Lofi & Chillout thư giãn', 'Bảng tên & Đếm ngày yêu + QR'],
    preset: {
      occasion: 'Kỷ Niệm Yêu • Chuyến Bay Ngân Hà',
      theme: 'galaxy_rose',
      melody: 'lofi_stars'
    }
  },
  {
    id: 'galaxy_love_3d',
    category: 'anniversary',
    isHot: true,
    hotRank: 9,
    salesCount: '1.8k+ đã tạo',
    title: 'Dải Ngân Hà Kỷ Niệm 3D',
    subtitle: '16.000 vì sao xoắn ốc 3D bay quanh trái tim pha lê & khung ảnh Polaroid',
    badge: '🔥 Best Seller TikTok',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/anniversary/galaxy-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #2e0854 0%, #9d174d 55%, #ff2a85 100%)',
    previewEmoji: '🪐',
    features: ['Ghép tới 8 ảnh 3D', 'Xoay 360° tương tác', 'Tâm thư + Nhạc nền'],
    preset: {
      occasion: 'Kỷ Niệm Yêu • Dải Ngân Hà Kỷ Niệm',
      defaultShape: 'galaxy',
      theme: 'pink',
      melody: 'romance'
    }
  },
  {
    id: 'anniversary_memory_train',
    category: 'anniversary',
    salesCount: 'Mới ra mắt',
    title: 'Chuyến Tàu Kỷ Niệm • Những Ga Ngày Đẹp Nhất 3D',
    subtitle: 'Đoàn tàu hơi nước chở ảnh hai bạn trên ô cửa, dừng ở từng ga cột mốc. Ga cuối đếm số ngày bên nhau rồi tàu bay lên trời vẽ trái tim',
    badge: '🚂 Kỷ Niệm Mới',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/anniversary/memory-train-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #060b1d 0%, #1e2f5c 50%, #6d1a33 100%)',
    previewEmoji: '🚂',
    features: ['3 ga cột mốc có ảnh & ngày riêng', 'Ga Hôm Nay tự đếm số ngày bên nhau', 'Tàu bay lên trời vẽ trái tim, tên hai bạn bằng hạt sáng'],
    preset: {
      occasion: 'Kỷ Niệm Yêu • Chuyến Tàu Kỷ Niệm',
      theme: 'train'
    }
  },
  {
    id: 'anniversary_tiny_planet',
    category: 'anniversary',
    salesCount: 'Mới ra mắt',
    title: 'Kỷ Niệm • Hành Tinh Nhỏ Của Hai Ta',
    subtitle: 'Hai chú thỏ mang tên hai bạn sống trên hành tinh tí hon. Người nhận xoay hành tinh tìm nhau, gieo hạt mọc cây kỷ niệm, bắt sao băng, cù lét đám mây mưa thành cầu vồng',
    badge: '🪐 Truyện Tương Tác',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/anniversary/tiny-planet-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #0d0b2a 0%, #2a2f6e 50%, #4fbf9a 100%)',
    previewEmoji: '🪐',
    features: ['5 chương truyện, người nhận tự tay chơi', 'Ảnh mọc thành cây kỷ niệm có chú thích', 'Tự đếm số ngày bên nhau từ ngày bắt đầu'],
    preset: {
      occasion: 'Kỷ Niệm Yêu • Hành Tinh Nhỏ',
      theme: 'tiny-planet'
    }
  }
];

// ============================================================================
// 3. SỰ KIỆN SINH NHẬT (BIRTHDAY) -> Thư mục: templates/birthday/
// ============================================================================
const BIRTHDAY_TEMPLATES = [
  {
    id: 'birthday_scrapbook_cube_cake_3d',
    category: 'birthday',
    isHot: true,
    hotRank: 16,
    salesCount: 'Mới ra mắt',
    title: 'Hộp Ảnh & Bánh Kem Cắt Lát 3D • Sinh Nhật Scrapbook',
    subtitle: 'Không gian Scrapbook hồng pastel dễ thương: khối lập phương ảnh 3D bung mở lớp lõi, bánh kem ảnh 2 tầng thổi nến & vuốt 3 nhát cắt tách lát lộ cốt bánh bông lan, mở thiệp giấy rách viết tay và tung bão ảnh Polaroid!',
    badge: '🎂🎀 Hot Sinh Nhật Mới',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/birthday/scrapbook-cube-cake-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #ffe5ea 0%, #f598aa 52%, #9d2f36 100%)',
    previewEmoji: '🎂',
    features: ['Khối lập phương ảnh 3D bung mở', 'Bánh kem ảnh 2 tầng thổi nến & cắt 3 nhát', 'Thiệp giấy rách + Bão ảnh Polaroid'],
    preset: {
      occasion: 'Sinh Nhật • Hộp Ảnh & Bánh Kem Cắt Lát 3D',
      theme: 'scrapbook_blush'
    }
  },
  {
    id: 'birthday_shooting_star_wish_3d',
    category: 'birthday',
    isHot: true,
    hotRank: 11,
    salesCount: 'Mới ra mắt',
    title: 'Bánh Hoa & Điều Ước Sao Băng 3D • Sinh Nhật Độc Bản',
    subtitle: 'Trải nghiệm 7 chương lãng mạn: con lăn ngày sinh nhật phát sáng, bánh hoa hồng 2 tầng 3D thắp que diêm & thổi nến qua micro, chọn 1 trong 4 thẻ điều ước thắt nơ hồng, trái tim ghép ảnh mosaic & cánh hoa rơi, thư giấy rách + Polaroid và thả điều ước theo sao băng!',
    badge: '🌠 Mẫu 3D Mới',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/birthday/shooting-star-wish-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #2d141d 0%, #7d2542 54%, #f5c878 100%)',
    previewEmoji: '🌠',
    features: ['Con lăn ngày sinh & Bánh hoa 2 tầng 3D', '4 thẻ điều ước nơ hồng & Trái tim ghép ảnh', 'Lá thư giấy rách Polaroid & Thả sao băng'],
    preset: {
      occasion: 'Sinh Nhật • Điều Ước Sao Băng 3D',
      theme: 'burgundy_gold'
    }
  },
  {
    id: 'birthday_memory_film_3d',
    category: 'birthday',
    isHot: true,
    hotRank: 10,
    salesCount: 'Mới ra mắt',
    title: 'Cuộn Băng Tuổi Mới 3D • Thư & Bánh Sinh Nhật',
    subtitle: 'Hành trình 9 chương đầy cảm xúc: tường ảnh kỷ niệm, bánh kem 3D thắp & thổi nến, cuộn băng Cassette phát nhạc, đếm số tuổi mới, lật bưu thiếp 3D, giữ tay ghép tim mở ảnh bí mật, viết điều ước gấp sao vào Hũ Sao Điều Ước & kết nối Chòm Sao!',
    badge: '📼 Mẫu 3D Mới',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/birthday/memory-film-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #2b1322 0%, #9d174d 52%, #f59e0b 100%)',
    previewEmoji: '📼',
    features: ['Bánh kem 3D, Cassette & Đếm tuổi mới', 'Bưu thiếp lật 3D & Ghép tim mở ảnh', 'Hũ Sao Điều Ước & Chòm Sao riêng'],
    preset: {
      occasion: 'Happy Birthday • Cuộn Băng Tuổi Mới 3D',
      theme: 'warm_memory'
    }
  },
  {
    id: 'birthday_surprise_gift_box',
    category: 'birthday',
    isHot: true,
    hotRank: 4,
    salesCount: 'Mới ra mắt',
    title: 'Hộp Quà Bất Ngờ 3D • Bật Tung Phép Màu Sinh Nhật',
    subtitle: 'Chạm hoặc nhấn giữ nén lò xo xoắn ốc 9 vòng qua 3 nhịp hé nắp, bật tung nắp nơ 6 cánh 3D & 4.800 hạt Pháo Hoa Morphing 3 chương chữ kèm 6 Khung Ảnh Kỷ Niệm, Bảng Tên 3D & nhạc 114 BPM!',
    badge: '🎁 Mẫu 3D Mới',
    price: 29000,
    oldPrice: 59000,
    engineUrl: 'templates/birthday/surprise-gift-box/index.html',
    previewGradient: 'linear-gradient(135deg, #be185d 0%, #7c3aed 52%, #22d3ee 100%)',
    previewEmoji: '🎁',
    features: ['Nén lò xo mở hộp quà bất ngờ 3D', 'Pháo hoa xếp 3 chương chữ + Ảnh', 'Nhạc sôi động & Thiệp QR'],
    preset: {
      occasion: 'Happy Birthday • Hộp Quà Bất Ngờ 3D',
      theme: 'party_neon'
    }
  },
  {
    id: 'birthday_zodiac_galaxy',
    category: 'birthday',
    isHot: true,
    hotRank: 5,
    salesCount: 'Mới ra mắt',
    title: 'Dải Ngân Hà Hoàng Đạo • 12 Chòm Sao 3D',
    subtitle: 'Chạm nối từng ngôi sao để thắp sáng chòm sao bản mệnh theo ngày sinh giữa Dải Ngân Hà 9.000 hạt, vòng Astrolabe 12 cung, bảng khắc tên 3D & 6 khung ảnh kỷ niệm bay quanh!',
    badge: '🌌 Mẫu 3D Mới',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/birthday/zodiac-galaxy/index.html',
    previewGradient: 'linear-gradient(135deg, #240c45 0%, #7c3aed 52%, #ec4899 100%)',
    previewEmoji: '🌌',
    features: ['12 Chòm Sao theo ngày sinh', 'Ngân hà 9.000 hạt & 6 Khung ảnh', 'Nhạc Celesta du dương + Thiệp QR'],
    preset: {
      occasion: 'Happy Birthday • Dải Ngân Hà Hoàng Đạo',
      theme: 'royal_amethyst'
    }
  },
  {
    id: 'birthday_summer_balloons_3d',
    category: 'birthday',
    salesCount: 'Mới ra mắt',
    title: 'Bong Bóng Mùa Hè 3D • Kỷ Niệm Tuổi Mới',
    subtitle: '28 quả bóng bay Fresnel phát sáng ẩn chứa lõi Ngôi Sao & 6 Khung Ảnh Polaroid 3D bên trong, chạm nổ pháo hoa Dual-Canvas tới Quả Bóng Hoàng Kim bùng tỏa 4.200 hạt Số Tuổi & Trái Tim Nắng Hạ!',
    badge: '🎈 Mẫu 3D Mới',
    price: 29000,
    oldPrice: 49000,
    engineUrl: 'templates/birthday/summer-balloons-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #ff7e5f 0%, #feb47b 45%, #4a154b 100%)',
    previewEmoji: '🎈',
    features: ['28 Bóng bay 3D ẩn ảnh Polaroid', 'Pháo hoa xếp Số Tuổi & Trái Tim', 'Tải 6 ảnh + Nhạc sinh nhật vui'],
    preset: {
      occasion: 'Happy Birthday • Bong Bóng Mùa Hè',
      theme: 'summer_glow'
    }
  },
  {
    id: 'birthday_cake_interactive',
    category: 'birthday',
    salesCount: '2.1k+ đã tạo',
    title: 'Bánh Sinh Nhật Thổi Nến & Pháo Hoa',
    subtitle: 'Thổi vào micro hoặc chạm để tắt nến ước nguyện, bầu trời lập tức bắn pháo hoa ghép tên!',
    badge: '🎂 Hot Sinh Nhật',
    price: 29000,
    oldPrice: 49000,
    engineUrl: 'templates/birthday/birthday-cake/index.html',
    previewGradient: 'linear-gradient(135deg, #3b0764 0%, #db2777 55%, #fbbf24 100%)',
    previewEmoji: '🎂',
    features: ['Thổi nến qua Micro/Chạm', 'Nổ pháo hoa ghép tên', 'Nhạc Happy Birthday'],
    preset: {
      occasion: 'Happy Birthday • Chúc Mừng Sinh Nhật'
    }
  },
  {
    id: 'birthday_carousel_3d',
    category: 'birthday',
    salesCount: 'Mới ra mắt',
    title: 'Vòng Quay Ngựa Gỗ Sinh Nhật • Thổi Nến Thật 3D',
    subtitle: 'Công viên đêm bật đèn, vòng quay ngựa gỗ chở ảnh của người nhận trên trống gương, tuổi mới thắp bằng bóng đèn. Thổi vào micro để tắt nến, pháo giấy và pháo hoa nổ tung',
    badge: '🎠 Sinh Nhật Viral',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/birthday/birthday-carousel-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #1a0b33 0%, #c0267a 55%, #f59e0b 100%)',
    previewEmoji: '🎠',
    features: ['Thổi nến thật bằng micro', 'Tên trên diềm vòng quay • Tuổi bằng bóng đèn', '8 ảnh xoay trên trống gương • Pháo giấy & pháo hoa'],
    preset: {
      occasion: 'Sinh Nhật • Vòng Quay Ngựa Gỗ',
      theme: 'carousel'
    }
  },
  {
    id: 'birthday_bear_bakery',
    category: 'birthday',
    salesCount: 'Mới ra mắt',
    title: 'Tiệm Bánh Gấu Nhỏ • Làm Bánh Sinh Nhật 3D',
    subtitle: 'Người nhận gọi gấu dậy, chọn vị, rót bột (rót quá là tràn!), gọi gấu ngủ quên dậy lấy bánh, phết kem, rắc cốm, cắm nến số tuổi rồi thổi nến. Gấu hắt xì bay bột trắng xóa',
    badge: '🧸 Truyện Tương Tác',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/birthday/bear-bakery-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #2a1416 0%, #7a2e45 50%, #ff8fb1 100%)',
    previewEmoji: '🧸',
    features: ['5 chương làm bánh, người nhận tự tay làm', 'Nến số đúng tuổi, cờ ghép tên, ảnh cắm trên bánh', 'Hát Happy Birthday, thổi nến thật'],
    preset: {
      occasion: 'Sinh Nhật • Tiệm Bánh Gấu Nhỏ',
      theme: 'bear-bakery'
    }
  }
];

// ============================================================================
// 4. SỰ KIỆN VALENTINE 14/2 (VALENTINE) -> Thư mục: templates/valentine/
// ============================================================================
const VALENTINE_TEMPLATES = [
  {
    id: 'valentine_phone_love_universe_3d',
    category: 'valentine',
    isHot: true,
    hotRank: 13,
    salesCount: 'Mới ra mắt',
    title: 'Mật Mã Tình Yêu 14/2 • Quả Cầu Ảnh & Thư Cupid 3D',
    subtitle: 'Trải nghiệm 8 chương độc đáo: Màn khóa iPhone thông báo Messenger, 2 chú gấu ôm nhau khi nhập mật mã 4 số, tin nhắn Valentine bật hộp quà, Trái Tim Hạt Đếm Ngày Yêu, Quả Cầu Ảnh 3D bung hành lang ảnh phát sáng & Phong thư sáp ong mở Thiệp Cupid!',
    badge: '📱 Hot Valentine 14/2',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/valentine/phone-love-universe-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #160711 0%, #8a1d4b 54%, #ff8cb6 100%)',
    previewEmoji: '📱',
    features: ['Màn khóa iPhone & Mật mã 2 chú gấu', 'Chat Messenger 14/2 & Đếm ngày yêu 3D', 'Quả cầu ảnh xoay, Phong thư & Thiệp Cupid'],
    preset: {
      occasion: 'Valentine 14/2 • Mật Mã Tình Yêu & Quả Cầu Ảnh',
      theme: 'valentine_neon'
    }
  },
  {
    id: 'valentine_crystal_puzzle_heart',
    category: 'valentine',
    isHot: true,
    hotRank: 1,
    salesCount: 'Mới ra mắt',
    title: 'Mảnh Ghép Pha Lê • Trái Tim Rubik Thủy Tinh 3D',
    subtitle: 'Chạm từng nhịp hoặc nhấn giữ tụ lực ghép 116 mảnh pha lê vát cạnh GLSL tán sắc cầu vồng quanh lõi 4.600 hạt ánh sáng, khóa Mảnh Khóa Tâm 180° "KENG!" và xoay Rubik 3 tầng trình diễn lăng kính cùng Glass Harmonica 86 BPM!',
    badge: '💎 Hot Valentine 14/2',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/valentine/crystal-puzzle-heart/index.html',
    previewGradient: 'linear-gradient(135deg, #0b1636 0%, #7c3aed 52%, #f472b6 100%)',
    previewEmoji: '💎',
    features: ['116 Mảnh Pha Lê ghép Trái Tim', 'Xoay Rubik 3 tầng & Lật 6 ô ảnh', 'Tiếng pha lê leng keng + Thiệp QR'],
    preset: {
      occasion: 'Happy Valentine’s Day 14/2 • Mảnh Ghép Pha Lê',
      theme: 'prism_diamond',
      melody: 'glass_harmonica'
    }
  },
  {
    id: 'valentine_love_book_3d',
    category: 'valentine',
    isHot: true,
    hotRank: 2,
    salesCount: 'Mới ra mắt',
    title: 'Cuốn Sách Tình Yêu • Sách Pop-Up 3D Cổ Tích',
    subtitle: 'Chạm mở khóa mề đay trái tim vàng trên cuốn sách da 3D, lật trang giấy uốn cong mềm qua chuỗi 9 trang bay vù vù để dựng nổi Lâu Đài Cổ Tích, Trái Tim Giấy 3 lớp & 6 Khung Ảnh Kỷ Niệm dưới ánh nến ấm cùng Acoustic Guitar 90 BPM',
    badge: '📖 Hot Valentine 14/2',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/valentine/love-book-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #2b0612 0%, #881337 54%, #fbbf24 100%)',
    previewEmoji: '📖',
    features: ['Sách da 3D & Lật trang cổ tích', 'Pop-Up Lâu Đài, Trái Tim & 6 ảnh', 'Tiếng lật giấy + Nhạc Acoustic'],
    preset: {
      occasion: 'Happy Valentine’s Day 14/2 • Cuốn Sách Tình Yêu',
      theme: 'royal_burgundy',
      melody: 'acoustic_90'
    }
  },
  {
    id: 'valentine_rose_vortex',
    category: 'valentine',
    isHot: true,
    hotRank: 3,
    salesCount: 'Mới ra mắt',
    title: 'Lốc Xoáy Hoa Hồng • Vũ Điệu Waltz 3D',
    subtitle: 'Xoay vòng đánh thức lốc xoáy 220 cánh hoa hồng 3D & 5.200 hạt ánh sáng theo nhịp Waltz 3/4, ngưng đọng thời gian 0.65s rồi kết thành Trái Tim 3D lộng lẫy cùng bảng tên & 6 khung ảnh viền vàng cổ điển',
    badge: '🌹 Hot Valentine 14/2',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/valentine/rose-vortex/index.html',
    previewGradient: 'linear-gradient(135deg, #2b0511 0%, #be123c 54%, #fde047 100%)',
    previewEmoji: '🌹',
    features: ['220 Cánh hoa hồng xoáy Trái Tim', 'Vũ điệu Waltz & 6 Khung ảnh vàng', 'Nhạc Waltz quý phái + Thiệp QR'],
    preset: {
      occasion: 'Happy Valentine’s Day 14/2 • Lốc Xoáy Hoa Hồng',
      theme: 'crimson_velvet',
      melody: 'waltz'
    }
  },
  {
    id: 'valentine_cupid_arrow_3d',
    category: 'valentine',
    salesCount: 'Mới ra mắt',
    title: 'Mũi Tên Cupid 3D • Nhịp Đập Trái Tim',
    subtitle: 'Kéo cung ánh sáng bắn mũi tên xé gió "Vút" ghim vào trái tim pha lê đập dồn dập, nứt ánh sáng vàng kim nở rộ tên đôi lứa & vòng cung ảnh 3D',
    badge: '💘 Hot Valentine 14/2',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/valentine/cupid-arrow-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #2b0614 0%, #be123c 52%, #f43f5e 100%)',
    previewEmoji: '💘',
    features: ['Kéo cung bắn mũi tên 3D', 'Trái tim nứt sáng & Hiện ảnh', 'Âm thanh Vút + Nhạc 14/2'],
    preset: {
      occasion: 'Happy Valentine’s Day 14/2',
      theme: 'ruby_valentine',
      melody: 'romance'
    }
  },
  {
    id: 'valentine_heart_3d',
    category: 'valentine',
    salesCount: '1.1k+ đã tạo',
    title: 'Vũ Trụ Valentine Ngọt Ngào 3D',
    subtitle: 'Không gian 3D sắc hồng tình nhân kết hợp trái tim pha lê và bộ sưu tập ảnh đôi',
    badge: '🌹 14/2 Đặc Biệt',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/valentine/sweet-universe-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #500724 0%, #be123c 55%, #fb7185 100%)',
    previewEmoji: '🌹',
    features: ['Trái tim 3D phát sáng', 'Tải 8 ảnh cặp đôi', 'AI gợi ý thư tình'],
    preset: {
      occasion: 'Happy Valentine’s Day 14/2',
      defaultShape: 'heart',
      theme: 'pink',
      melody: 'romance'
    }
  },
  {
    id: 'valentine_love_lock_bridge',
    category: 'valentine',
    salesCount: 'Mới ra mắt',
    title: 'Cây Cầu Khóa Tình Yêu • Ném Chìa Xuống Sông 3D',
    subtitle: 'Cây cầu đêm phủ hàng nghìn ổ khóa, ổ khóa trái tim vàng tự khắc tên hai bạn. Bấm ném chìa xuống sông, mặt nước gợn sóng hình trái tim, đèn trời bay lên và pháo hoa nổ trên thành phố',
    badge: '🔒 Valentine Mới',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/valentine/love-lock-bridge-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #030614 0%, #5a1030 55%, #f2c35a 100%)',
    previewEmoji: '🔒',
    features: ['Ổ khóa vàng khắc tên & ngày của hai bạn', 'Ném chìa tạo gợn sóng trái tim phát sáng', 'Ảnh polaroid treo lan can • Đèn trời & pháo hoa'],
    preset: {
      occasion: 'Valentine • Cây Cầu Khóa Tình Yêu',
      theme: 'lovelock'
    }
  },
  {
    id: 'valentine_penguin_date',
    category: 'valentine',
    salesCount: 'Mới ra mắt',
    title: 'Buổi Hẹn Mini • Hai Chú Cánh Cụt 3D',
    subtitle: 'Người nhận giúp chú cánh cụt lấy can đảm tặng viên sỏi, uống chung ly hai ống hút, che dù khi trời mưa, rồi chụp photobooth ra dải ảnh lưu về máy',
    badge: '🐧 Truyện Tương Tác',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/valentine/penguin-date-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #1e1030 0%, #a04c86 55%, #ffa3b8 100%)',
    previewEmoji: '🐧',
    features: ['5 chương hẹn hò, người nhận tự tay chơi', 'Photobooth chụp 4 kiểu, lưu dải ảnh về máy', 'Quán cà phê & biển hiệu mang tên hai bạn'],
    preset: {
      occasion: 'Valentine • Buổi Hẹn Mini',
      theme: 'penguin-date'
    }
  }
];

// ============================================================================
// 5. SỰ KIỆN NGÀY PHỤ NỮ 8/3 & 20/10 (WOMEN) -> Thư mục: templates/women/
// ============================================================================
const WOMEN_TEMPLATES = [
  {
    id: 'women_flower_bouquet_letter_3d',
    category: 'women',
    isHot: true,
    hotRank: 17,
    salesCount: 'Mới ra mắt',
    title: 'Bó Hoa Kỷ Niệm & Thư Tay 3D • Quà 8/3 & 20/10',
    subtitle: 'Rừng hoa nở rộ quanh ảnh kỷ niệm, gói từng bông hoa chứa ảnh vào bó hoa giấy kraft nơ đỏ tag viết tay kèm thẻ lời chúc Polaroid, phong thư đóng dấu bưu điện và lá thư giấy kem cổ điển dán băng keo hồng!',
    badge: '💐💌 Hot 8/3 & 20/10 Mới',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/women/flower-bouquet-letter-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #391b26 0%, #c84b66 48%, #fdeede 100%)',
    previewEmoji: '💐',
    features: ['Rừng hoa nở & Đoá hoa ảnh tâm điểm', 'Bó hoa ảnh kỷ niệm + Thẻ Polaroid lời chúc', 'Phong thư đóng mộc & Thư cổ điển 8/3 – 20/10'],
    preset: {
      occasion: 'Chúc Mừng 8/3 & 20/10 • Bó Hoa Kỷ Niệm',
      occasionType: '20/10',
      theme: 'peach_floral'
    }
  },
  {
    id: 'women_crystal_rose_3d',
    category: 'women',
    salesCount: 'Mới ra mắt',
    title: 'Bông Hồng Thủy Tinh 3D • Nụ Hồng Pha Lê Hé Nở',
    subtitle: 'Đóa hồng pha lê trong suốt từ từ hé nở từng lớp cánh trong lồng kính hoàng gia, phát sáng caustics lung linh kèm tiếng đàn Piano thanh khiết & khung ảnh kỷ niệm 3D',
    badge: '🌹 Pha Lê Hoàng Gia',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/women/crystal-rose-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #1a051d 0%, #831843 50%, #f472b6 100%)',
    previewEmoji: '🌹',
    features: ['Đóa hồng pha lê 3D hé nở đa tầng', 'Ánh sáng Caustics & Khung ảnh 3D', 'Nhạc Piano êm ái + Thiệp QR'],
    preset: {
      occasion: 'Chúc mừng 8/3',
      occasionType: '8/3',
      theme: 'ruby_rose'
    }
  },
  {
    id: 'women_thousand_wishes',
    category: 'women',
    salesCount: 'Mới ra mắt',
    title: 'Ngàn Lời Chúc • Pháo Hoa Morphing Text',
    subtitle: 'Pháo hoa nở bung thành các cụm chữ "Xinh đẹp", "Giỏi giang", "Hạnh phúc" bay lượn rồi hút tụ lại thành "Chúc mừng 8/3" hoặc "20/10" cùng tên người nhận',
    badge: '🎆 Hot 8/3 & 20/10',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/women/thousand-wishes-fireworks/index.html',
    previewGradient: 'linear-gradient(135deg, #2b0618 0%, #9d174d 52%, #f472b6 100%)',
    previewEmoji: '🎆',
    features: ['Pháo hoa Morphing Text 3D', 'Chọn dịp 8/3 hoặc 20/10 + Album ảnh', 'Nhạc Lofi Pop Web Audio + Thiệp QR'],
    preset: {
      occasion: 'Chúc mừng 8/3',
      occasionType: '8/3',
      theme: 'rose_gold'
    }
  },
  {
    id: 'women_glowing_flower_garden',
    category: 'women',
    salesCount: 'Mới ra mắt',
    title: 'Vườn Hoa Ánh Sáng 3D • Trăm Hoa Đua Nở',
    subtitle: 'Cánh đồng cỏ 3D đung đưa trong đêm huyền diệu, làn sóng ánh sáng đánh thức hàng trăm đóa hoa phát sáng bung nở dọc màn hình kèm tiếng chim xuân & giai điệu êm dịu',
    badge: '🌸 Khu Vườn Phép Thuật',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/women/glowing-flower-garden/index.html',
    previewGradient: 'linear-gradient(135deg, #07191e 0%, #0f5156 48%, #f472b6 100%)',
    previewEmoji: '🌷',
    features: ['Thảm cỏ & Hoa 3D bung nở liên hoàn', 'Chạm gieo hoa sáng & Khung ảnh 3D', 'Tiếng chim xuân + Nhạc dạo êm dịu'],
    preset: {
      occasion: 'Chúc mừng 8/3',
      occasionType: '8/3',
      theme: 'rose_emerald'
    }
  },
  {
    id: 'women_flowing_silk_3d',
    category: 'women',
    salesCount: 'Mới ra mắt',
    title: 'Dải Lụa Bay 3D • Vén Màn Kỷ Niệm',
    subtitle: 'Dải lụa satin 3D mềm mại bay uốn lượn trong gió, vuốt vén màn lụa hé lộ vòng cung ảnh kỷ niệm & bảng tên khắc vàng kèm nhạc Chillout êm dịu',
    badge: '🎀 Lụa Satin 3D',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/women/flowing-silk-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #24071c 0%, #9d174d 50%, #f9a8d4 100%)',
    previewEmoji: '🎀',
    features: ['Vén lụa satin 3D tương tác', 'Bảng tên khắc vàng & Vòng ảnh 3D', 'Nhạc Chillout + Tiếng gió êm'],
    preset: {
      occasion: 'Chúc mừng 8/3',
      occasionType: '8/3',
      theme: 'rose_silk'
    }
  },
  {
    id: 'women_muse_gallery',
    category: 'women',
    salesCount: 'Mới ra mắt',
    title: 'Triển Lãm Nàng Thơ • Kiệt Tác Mang Tên Nàng 3D',
    subtitle: 'Phòng tranh hoàng gia về đêm, ảnh của nàng được vẽ lại thành tranh sơn dầu dưới đèn rọi, bảng đồng khắc lời khen. Cuối sảnh là kiệt tác phủ khăn nhung: bấm vén màn để đèn bật, hoa hồng rơi và tiếng vỗ tay vang lên',
    badge: '🖼️ 8/3 • 20/10 Mới',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/women/muse-gallery-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #1a0610 0%, #7a1028 55%, #d4a24c 100%)',
    previewEmoji: '🖼️',
    features: ['Ảnh hóa tranh sơn dầu có đèn rọi', 'Bảng đồng khắc 3 lời khen riêng', 'Vén màn kiệt tác • Hoa hồng rơi & vỗ tay'],
    preset: {
      occasion: '8/3 • Triển Lãm Nàng Thơ',
      occasionType: '8/3',
      theme: 'musegallery'
    }
  },
  {
    id: 'women_hedgehog_garden',
    category: 'women',
    salesCount: 'Mới ra mắt',
    title: 'Khu Vườn Của Nàng • Chú Nhím Làm Vườn 3D',
    subtitle: 'Khu vườn xám buồn ngủ quên, một quả bóng gai lăn vào rồi hóa ra chú nhím đội mũ rơm. Người nhận chạm nụ cho nhím tưới, mỗi bông nở ra một lời khen, bướm đậu làm nhím nhột cuộn tròn, rồi nhím ôm bó hoa to hơn người lạch bạch mang tặng',
    badge: '🦔 Truyện Tương Tác',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/women/hedgehog-garden-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #22170f 0%, #c8553d 55%, #ffc496 100%)',
    previewEmoji: '🦔',
    features: ['5 bông hoa nở ra 5 lời khen tự viết', 'Vườn xám dần có màu khi hoa nở', 'Chọn ruy băng, gói bó hoa tặng nàng'],
    preset: {
      occasion: '8/3 • Khu Vườn Của Nàng',
      occasionType: '8/3',
      theme: 'hedgehog-garden'
    }
  }
];

// ============================================================================
// 6. SỰ KIỆN 19/11 QUỐC TẾ NAM GIỚI (MENSDAY) -> Thư mục: templates/mensday/
// ============================================================================
const MENSDAY_TEMPLATES = [
  {
    id: 'mensday_secret_door_1911',
    category: 'mensday',
    isHot: true,
    hotRank: 14,
    salesCount: 'Mới ra mắt',
    title: 'Cánh Cửa Bí Mật 19/11 • Không Gian Kỷ Niệm 360°',
    subtitle: 'Cô gái nhỏ dẫn lối trước cổng vòm cổ tích, nhập mật khẩu ngày kỷ niệm mở tung cánh cửa bước vào vũ trụ đêm 360° ảnh Polaroid, mây lời chúc và phong thư gấu 19/11',
    badge: '🚪👔 Quốc Tế Nam Giới 19/11',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/mensday/secret-door-1911/index.html',
    previewGradient: 'linear-gradient(135deg, #1b1736 0%, #6d3a58 52%, #f4cbd6 100%)',
    previewEmoji: '🚪',
    features: ['Mở khóa cánh cửa bằng ngày kỷ niệm', 'Không gian 360° Polaroid & Mây lời chúc', 'Phong thư Gấu 19/11 + Tùy chỉnh & Nhạc'],
    preset: {
      occasion: 'Quốc Tế Nam Giới 19/11 • Cánh Cửa Kỷ Niệm',
      theme: 'storybook_midnight'
    }
  },
  {
    id: 'mensday_award_night',
    category: 'mensday',
    salesCount: 'Mới ra mắt',
    title: 'Lễ Trao Cúp • Người Đàn Ông Của Năm 3D',
    subtitle: 'Đi thảm đỏ giữa ánh flash, bước vào hội trường lễ trao giải với màn LED khổng lồ chiếu đề cử và bảng chỉ số vui tự đặt. Mở phong bì trong tiếng trống dồn, cúp vàng khắc tên trồi lên giữa pháo giấy và pháo hoa sân khấu',
    badge: '🏆 19/11 Mới',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/mensday/award-night-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #05080f 0%, #1e3a8a 55%, #f5c542 100%)',
    previewEmoji: '🏆',
    features: ['Cúp vàng 3D khắc tên người nhận', 'Bảng chỉ số vui tự đặt trên màn LED', 'Mở phong bì • Trống dồn, pháo giấy & vỗ tay'],
    preset: {
      occasion: 'Quốc Tế Nam Giới 19/11 • Lễ Trao Cúp',
      theme: 'award_night'
    }
  },
  {
    id: 'mensday_super_hero',
    category: 'mensday',
    salesCount: 'Mới ra mắt',
    title: 'Siêu Anh Hùng Nhà Mình • Truyện Tranh 19/11 3D',
    subtitle: 'Truyện tranh 3D có gương mặt thật của người nhận: thay bóng đèn trên ghế rung rinh, gồng mở nắp lọ dưa, hét toáng vì con gián rồi dũng cảm úp cốc, xách năm túi đồ một chuyến kèm cả mèo. Cuối truyện được trao áo choàng và huy chương 19/11',
    badge: '🦸 Truyện Tương Tác',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/mensday/super-hero-home-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #0b1430 0%, #1d3557 50%, #e63946 100%)',
    previewEmoji: '🦸',
    features: ['Ảnh thật làm gương mặt siêu anh hùng', '5 nhiệm vụ việc nhà vui nhộn, người nhận tự chơi', 'Áo choàng in chữ cái tên, huy chương 19/11'],
    preset: {
      occasion: 'Quốc Tế Nam Giới 19/11 • Siêu Anh Hùng Nhà Mình',
      theme: 'super_hero_home'
    }
  }
];

// ============================================================================
// 7. SỰ KIỆN LỄ TẾT & GIÁNG SINH (HOLIDAY) -> Thư mục: templates/holiday/
// ============================================================================
const HOLIDAY_TEMPLATES = [
  {
    id: 'christmas_tree_3d',
    category: 'holiday',
    salesCount: '2.8k+ đã tạo',
    title: 'Cây Thông Noel 3D Hoàng Gia & Cử Chỉ Tay',
    subtitle: 'Cây thông 3D đính album ảnh, tuyết rơi lãng mạn, biến hình Trái Tim và hỗ trợ điều khiển cử chỉ tay AI',
    badge: '🎄 Hot Giáng Sinh',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/holiday/christmas-tree-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #051923 0%, #003554 50%, #d4af37 100%)',
    previewEmoji: '🎄',
    features: ['Cây thông tuyết rơi 3D', 'Điều khiển cử chỉ tay AI', 'Tải 8 ảnh + Thiệp QR Noel'],
    preset: {
      occasion: 'Merry Christmas & Happy New Year'
    }
  },
  {
    id: 'holiday_fireworks',
    category: 'holiday',
    salesCount: '1.4k+ đã tạo',
    title: 'Pháo Hoa Giao Thừa & Countdown Tết 2027',
    subtitle: 'Mô phỏng pháo hoa đa tầng chân thực (11 loại pháo hoa), âm thanh nổ sống động, màn chúc Tết thiêng liêng',
    badge: '🧧 Tết Đinh Mùi 2027',
    price: 25000,
    oldPrice: 45000,
    engineUrl: 'templates/holiday/tet-fireworks/index.html',
    previewGradient: 'linear-gradient(135deg, #450a0a 0%, #b91c1c 55%, #f59e0b 100%)',
    previewEmoji: '🎆',
    features: ['11 loại pháo hoa chân thực', 'Âm thanh nổ đa tầng Web Audio', 'Đại tiệc pháo hoa Finale'],
    preset: {
      occasion: 'Chúc Mừng Năm Mới 2027 • Tết Đinh Mùi',
      theme: 'gold'
    }
  },
  {
    id: 'reindeer_sleigh_magic',
    category: 'holiday',
    salesCount: 'Mới ra mắt',
    title: 'Tuần Lộc Chạy Qua • Bụi Tiên Tụ Chữ',
    subtitle: 'Cỗ xe tuần lộc lướt ngang mặt trăng khổng lồ, rải bụi tiên tụ thành lời chúc & đánh rơi hộp quà kỷ niệm',
    badge: '🦌 Noel Điện Ảnh',
    price: 35000,
    oldPrice: 59000,
    engineUrl: 'templates/holiday/reindeer-ride/index.html',
    previewGradient: 'linear-gradient(135deg, #040814 0%, #172554 55%, #312e81 100%)',
    previewEmoji: '🛷',
    features: ['Bóng xe tuần lộc qua mặt trăng', 'Bụi tiên tụ chữ & Tuyết rơi 2 lớp', 'Chạm hộp quà rơi bung ảnh kỷ niệm'],
    preset: {
      occasion: 'Merry Christmas • Giáng Sinh An Lành',
      theme: 'gold'
    }
  },
  {
    id: 'spring_blossom_3d',
    category: 'holiday',
    salesCount: 'Mới ra mắt',
    title: 'Chạm Đến Đâu, Hoa Nở Đến Đó • Đào Mai 3D',
    subtitle: 'Cành khô trong đêm chờ người nhận đánh thức: vuốt tới đâu hoa nở tới đó, trời sáng dần, hái 5 phong bao có ảnh & lời chúc, rồi cánh hoa bay lên xếp thành tên',
    badge: '🌸 VIP Tết 2027',
    price: 50000,
    oldPrice: 89000,
    engineUrl: 'templates/holiday/spring-blossom-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #3b0722 0%, #991b1b 52%, #f59e0b 100%)',
    previewEmoji: '🌸',
    features: ['Vuốt tới đâu, hoa nở tới đó', 'Hái 5 phong bao có ảnh & lời chúc riêng', 'Cánh hoa xếp thành tên người nhận'],
    preset: {
      occasion: 'Chúc Mừng Năm Mới 2027',
      theme: 'gold'
    }
  },
  {
    id: 'ong_do_cho_chu_3d',
    category: 'holiday',
    salesCount: 'Mới ra mắt',
    title: 'Ông Đồ Cho Chữ • Tự Tay Viết Tên 3D',
    subtitle: 'Người nhận mài mực rồi cầm bút lông viết tên mình lên giấy đỏ, đóng triện của bạn, được ông đồ tặng một chữ nhũ vàng & treo lên tường cùng câu đối, ảnh kỷ niệm',
    badge: '🖌️ Xin Chữ Đầu Xuân',
    price: 50000,
    oldPrice: 89000,
    engineUrl: 'templates/holiday/ong-do-cho-chu/index.html',
    previewGradient: 'linear-gradient(135deg, #7f1d1d 0%, #c8161d 50%, #e2a63e 100%)',
    previewEmoji: '🖌️',
    features: ['Mài mực, bút lông viết từng nét tên', 'Triện khắc tên người gửi', 'Chữ nhũ vàng, câu đối & ảnh treo tường'],
    preset: {
      occasion: 'Chúc Mừng Năm Mới 2027',
      theme: 'gold'
    }
  },
  {
    id: 'red_envelope_3d',
    category: 'holiday',
    salesCount: 'Mới ra mắt',
    title: 'Lì Xì Đỏ 3D • Gieo Quẻ Đầu Năm',
    subtitle: 'Vuốt mở bao lì xì 3D (3 skin tùy chọn), hàng trăm đồng xu vàng phun trào xếp chữ "Tài Lộc - Bình An" & chạm Gieo Quẻ Đầu Năm / Voucher',
    badge: '🧧 Hot Trend Tết',
    price: 39000,
    oldPrice: 79000,
    engineUrl: 'templates/holiday/red-envelope-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #450a0a 0%, #b91c1c 55%, #f59e0b 100%)',
    previewEmoji: '🧧',
    features: ['Vuốt mở bao lì xì 3D + 3 Skin', 'Xu vàng phun trào xếp chữ Tài Lộc', 'Gieo Quẻ Đầu Năm'],
    preset: {
      occasion: 'Chúc Mừng Năm Mới • Tài Lộc Bình An',
      theme: 'gold'
    }
  },
  {
    id: 'snow_globe_magic',
    category: 'holiday',
    salesCount: 'Mới ra mắt',
    title: 'Quả Cầu Tuyết Ma Thuật • Tuyết Tụ Chữ 3D',
    subtitle: 'Lắc nhẹ điện thoại, bão tuyết trong quả cầu thủy tinh cuộn lên rồi tụ thành tên người ấy. Mở hộp quà dưới chân cầu để đọc thư & xem ảnh kỷ niệm',
    badge: '🔮 Noel Ma Thuật',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/holiday/snow-globe-magic/index.html',
    previewGradient: 'linear-gradient(135deg, #1b0f0a 0%, #3b1c12 48%, #0f2942 100%)',
    previewEmoji: '🔮',
    features: ['Tuyết tụ thành tên & lời chúc riêng', 'Ảnh của bạn trong khung gỗ 3D + 6 ảnh trong hộp quà', 'Lắc điện thoại • Nhạc Noel • 3 không khí'],
    preset: {
      occasion: 'Merry Christmas',
      theme: 'warm_gold'
    }
  },
  {
    id: 'christmas_house_tour',
    category: 'holiday',
    salesCount: 'Mới ra mắt',
    title: 'Ghé Thăm Nhà Giáng Sinh • Yêu Tinh Dẫn Đường',
    subtitle: 'Một chú yêu tinh cầm đèn lồng gõ cửa, dẫn người ấy vào ngôi nhà gỗ ấm áp: cây thông bừng sáng, lò sưởi rực lửa, chiếc tất thêu tên và lá thư chờ sẵn trên bàn',
    badge: '🏡 Tour Noel 3D',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/holiday/christmas-house-tour/index.html',
    previewGradient: 'linear-gradient(135deg, #2c100c 0%, #6b1414 50%, #0f2942 100%)',
    previewEmoji: '🏡',
    features: ['Tour 3D như phim: gõ cửa, thắp cây thông, đốt lò sưởi', 'Tên thêu trên tất & kết từ hạt sáng • 3 ảnh trên lò sưởi', '4 chất liệu tường • Lá thư tay • Nhạc hộp Noel'],
    preset: {
      occasion: 'Merry Christmas',
      theme: 'knit'
    }
  },
  {
    id: 'holiday_goat_tet',
    category: 'holiday',
    salesCount: 'Mới ra mắt',
    title: 'Dê Con Về Nhà Ăn Tết • Xuân Đinh Mùi 2027 3D',
    subtitle: 'Chiều 30 Tết, bé dê đeo ba lô về nhà: người nhận gõ cửa, thắp đèn lồng, cùng gói bánh chưng (dê còn ăn vụng đỗ), hái 3 bao lộc mai ra 3 lời chúc, mở bao lì xì bí mật rồi đếm ngược giao thừa, pháo hoa xếp thành tên người nhận',
    badge: '🐐 Truyện Tương Tác',
    price: 39000,
    oldPrice: 69000,
    engineUrl: 'templates/holiday/goat-tet-home-3d/index.html',
    previewGradient: 'linear-gradient(135deg, #1a0505 0%, #c1121f 55%, #ffd36e 100%)',
    previewEmoji: '🐐',
    features: ['Pháo hoa giao thừa xếp thành tên người nhận', 'Câu đối có tên, 3 lộc mai là 3 lời chúc riêng', 'Gói bánh chưng, mở lì xì có quà bạn tự đặt'],
    preset: {
      occasion: 'Tết Đinh Mùi 2027 • Dê Con Về Nhà Ăn Tết',
      theme: 'goat_tet_home'
    }
  }
];

// Gộp tất cả bộ Template từ 7 Sự kiện vào Danh mục Tổng (TEMPLATES_CATALOG)
const TEMPLATES_CATALOG = [
  ...CONFESS_TEMPLATES,
  ...ANNIVERSARY_TEMPLATES,
  ...BIRTHDAY_TEMPLATES,
  ...VALENTINE_TEMPLATES,
  ...WOMEN_TEMPLATES,
  ...MENSDAY_TEMPLATES,
  ...HOLIDAY_TEMPLATES
];

const TEMPLATES_BY_CATEGORY = {
  confess: CONFESS_TEMPLATES,
  anniversary: ANNIVERSARY_TEMPLATES,
  birthday: BIRTHDAY_TEMPLATES,
  valentine: VALENTINE_TEMPLATES,
  women: WOMEN_TEMPLATES,
  mensday: MENSDAY_TEMPLATES,
  holiday: HOLIDAY_TEMPLATES
};

if (typeof window !== 'undefined') {
  window.EVENT_CATEGORIES = EVENT_CATEGORIES;
  window.TEMPLATES_CATALOG = TEMPLATES_CATALOG;
  window.TEMPLATES_BY_CATEGORY = TEMPLATES_BY_CATEGORY;
}
if (typeof globalThis !== 'undefined') {
  globalThis.EVENT_CATEGORIES = EVENT_CATEGORIES;
  globalThis.TEMPLATES_CATALOG = TEMPLATES_CATALOG;
  globalThis.TEMPLATES_BY_CATEGORY = TEMPLATES_BY_CATEGORY;
}

// Giá chỉnh trong trang admin ghi đè giá mặc định ở trên, nạp 1 lần mỗi lần tải trang (bỏ qua khi mở bằng file://).
// Nạp xong phát sự kiện 'catalog-prices-updated' để trang đang mở vẽ lại giá.
if (typeof window !== 'undefined' && typeof fetch === 'function' && /^https?:$/.test(window.location.protocol)) {
  fetch('/api/template-prices', { cache: 'no-store' })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      const prices = (data && data.prices) || {};
      let changed = false;
      TEMPLATES_CATALOG.forEach((tpl) => {
        const custom = prices[tpl.id];
        if (!custom || !(Number(custom.price) > 0)) return;
        tpl.price = Number(custom.price);
        tpl.oldPrice = Number(custom.oldPrice) > 0 ? Number(custom.oldPrice) : null;
        changed = true;
      });
      if (changed) window.dispatchEvent(new Event('catalog-prices-updated'));
    })
    .catch(() => {});
}
