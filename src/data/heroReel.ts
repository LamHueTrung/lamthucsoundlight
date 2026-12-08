export interface HeroReelFrame {
  id: string;
  chapterIndex: number; // 0..3
  image: string;
  alt: string;
  caption: string;
  objectPosition: string;
}

export const HERO_REEL_FRAMES: HeroReelFrame[] = [
  // Chapter 1: Mở màn Sân khấu & Đèn Par LED / Beam 295 (3 ảnh)
  {
    id: 'reel-01',
    chapterIndex: 0,
    image: '/assets/aistudio/2aOboRHpwtz760HTKCeWHSPmUdzszdIAGclZDK5I_d885939e.jpg',
    alt: 'Giàn đèn Par LED đuổi màu và 4 đèn Moving Head Beam 295 thực tế',
    caption: 'Giàn Par LED đuổi màu & 4 Moving Head Beam 295',
    objectPosition: '50% 35%',
  },
  {
    id: 'reel-02',
    chapterIndex: 0,
    image: '/assets/aistudio/2aOboRHpxQi8wE5XWPDgSKtJNvKeMhVeyTjLHC9w_4dfc4797.jpg',
    alt: 'Kiểm định đèn Moving Head Beam 295 & Par LED trước khi xuất kho',
    caption: 'Kiểm định Moving Head Beam 295 & Par LED-18',
    objectPosition: '50% 40%',
  },
  {
    id: 'reel-03',
    chapterIndex: 0,
    image: '/assets/aistudio/2aOboRHpwwlA4tBlVjMCrTlYoEayE8pnTgE0hl5c_69534d1c.jpg',
    alt: 'Không gian ánh sáng sân khấu rạp tiệc thực tế',
    caption: 'Không gian ánh sáng sân khấu rạp tiệc',
    objectPosition: '50% 40%',
  },

  // Chapter 2: Hệ thống Âm thanh Line Array & Mixer MIDAS (3 ảnh)
  {
    id: 'reel-04',
    chapterIndex: 1,
    image: '/assets/aistudio/2aOboRHpx9LfvkOvdQoSSfxCI2oQIn2IALCSrJBo_008f9731.jpg',
    alt: 'Hệ thống loa Line Array và Sub đôi tại sự kiện ngoài trời',
    caption: 'Loa Line Array & Sub đôi công suất lớn',
    objectPosition: '50% 45%',
  },
  {
    id: 'reel-05',
    chapterIndex: 1,
    image: '/assets/aistudio/2aOboRHpxGKMimLUZLpBho89bHxiOfezPBd5Ka5g_a2486df0.jpg',
    alt: 'Trạm điều khiển bàn Mixer kỹ thuật số MIDAS & ánh sáng MA2',
    caption: 'Trạm điều khiển Mixer MIDAS & DMX MA2',
    objectPosition: '50% 45%',
  },
  {
    id: 'reel-06',
    chapterIndex: 1,
    image: '/assets/aistudio/2aOboRHpx0REp4hOTmCgspT36sJ3aB6LSQJBta1Q_abbb7a13.jpg',
    alt: 'Hệ thống âm thanh sự kiện ngoài trời quy mô hàng trăm khách',
    caption: 'Hệ thống âm thanh sự kiện quy mô lớn',
    objectPosition: '50% 40%',
  },

  // Chapter 3: Tiệc cưới & Hiệu ứng Lễ đài (3 ảnh)
  {
    id: 'reel-07',
    chapterIndex: 2,
    image: '/assets/aistudio/2aOboRHpxN3RKnXBAcxsymq5xEYuTDGpiey62nxY_f687b8c4.jpg',
    alt: 'Sân khấu Lễ Tân Hôn với đèn Moving Head Beam SVT',
    caption: 'Lễ Tân Hôn · Moving Head Beam SVT & Par LED',
    objectPosition: '50% 35%',
  },
  {
    id: 'reel-08',
    chapterIndex: 2,
    image: '/assets/aistudio/2aOboRHpx0VTXoOKqCbK3EOzJ13YHLwNTNcnjS5o_b7cd5b4d.jpg',
    alt: 'Ánh sáng lễ đài tiệc cưới tôn da chuẩn quay chụp',
    caption: 'Ánh sáng lễ đài tôn da chuẩn quay chụp',
    objectPosition: '50% 35%',
  },
  {
    id: 'reel-09',
    chapterIndex: 2,
    image: '/assets/aistudio/2aOboRHpx3IcdhfF7XmMGgxviFXRnTOjOTShz9YO_2e48e4e0.jpg',
    alt: 'Bố trí giàn đèn và không gian rạp tiệc cưới',
    caption: 'Thi công giàn đèn đồng bộ không gian rạp cưới',
    objectPosition: '50% 35%',
  },

  // Chapter 4: Đồng hành cùng Nghệ sĩ & Vận hành Trọn gói (3 ảnh)
  {
    id: 'reel-10',
    chapterIndex: 3,
    image: '/assets/aistudio/2aOboRHpx7T1n11uB6GVoaHbwU9MDbABMFJh4AvQ_2e6ef6b6.jpg',
    alt: 'Đội ngũ Lâm Thức Sound & Light đồng hành cùng nghệ sĩ Ngô Kiến Huy',
    caption: 'Đồng hành cùng Nghệ sĩ Ngô Kiến Huy · 5G MobiFone',
    objectPosition: '50% 18%',
  },
  {
    id: 'reel-11',
    chapterIndex: 3,
    image: '/assets/aistudio/2aOboRHpx6FSaXVmjAqZzP9I4IykFpne8OKqFco4_aafafe8c.jpg',
    alt: 'Đội ngũ kỹ thuật viên vận hành trực tiếp tại sự kiện',
    caption: 'Kỹ thuật viên trực bàn xuyên suốt chương trình',
    objectPosition: '50% 30%',
  },
  {
    id: 'reel-12',
    chapterIndex: 3,
    image: '/assets/aistudio/2aOboRHpxEcmZkVN3Zl76lrC8HN9JAWWP0dlRPBw_d8cae964.jpg',
    alt: 'Hoàn thiện lắp đặt và bàn giao sân khấu sự kiện',
    caption: 'Hoàn thiện lắp đặt & test âm trước giờ đón khách',
    objectPosition: '50% 35%',
  },
];
