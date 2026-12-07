import { EventCategory, LightingThemeId } from '@/types/stage';

export interface MobileStoryChapter {
  id: 'birthday' | 'wedding' | 'corporate';
  index: string;
  shortLabel: string;
  eventTitle: string;
  headline: string;
  description: string;
  highlights: [string, string];
  ctaLabel: string;
  image: string;
  imageAlt: string;
  objectPosition: string;
  category: EventCategory;
  lightingThemeId: LightingThemeId;
  recommendedPackageId: string;
  parColors: [string, string, string];
  accentHex: string;
}

export const MOBILE_INTRO_SCENE = {
  image: '/assets/aistudio/2aOboRHpwtz760HTKCeWHSPmUdzszdIAGclZDK5I_d885939e.jpg',
  imageAlt:
    'Hình ảnh thực tế hệ thống sân khấu Lâm Thức Sound & Light gồm giàn đèn Par LED đuổi màu và 4 đèn Moving Head Beam đánh tia qua lớp khói trong không gian rạp tiệc',
  objectPosition: '52% 26%',
  kicker: 'Lâm Thức · Sound & Light',
  headline: 'Âm thanh & ánh sáng sân khấu thực tế',
  subline: 'Par LED đuổi màu · 4 Moving Head Beam 295 · Mixer MIDAS · MA2 DMX',
};

export const MOBILE_STORY_CHAPTERS: MobileStoryChapter[] = [
  {
    id: 'birthday',
    index: '01',
    shortLabel: 'Tiệc rạp',
    eventTitle: 'Sinh nhật · Tiệc gia đình',
    headline: 'Không khí ấm cúng, vận hành DMX chuẩn từng khoảnh khắc.',
    description: 'Hệ thống đèn ấm, loa Line Array và bàn điều khiển ánh sáng trực tiếp tại không gian rạp tiệc.',
    highlights: ['Điều khiển DMX trực tiếp', 'Âm thanh 10–25 bàn'],
    ctaLabel: 'Khám phá gói tiệc gia đình',
    image: '/assets/aistudio/2aOboRHpxM1I1Q1NC7tXnggDHdvGTwqoWNiY3JtQ_579bb169.jpg',
    imageAlt:
      'Hình ảnh thực tế bàn điều khiển ánh sáng DMX cùng dàn loa Line Array và ánh đèn ấm trong không gian tiệc tối',
    objectPosition: 'center 38%',
    category: EventCategory.BIRTHDAY,
    lightingThemeId: LightingThemeId.BIRTHDAY,
    recommendedPackageId: 'pkg-standard',
    parColors: ['#F59E0B', '#FBBF24', '#F472B6'],
    accentHex: '#F59E0B',
  },
  {
    id: 'wedding',
    index: '02',
    shortLabel: 'Cưới hỏi',
    eventTitle: 'Cưới hỏi · Lễ tân hôn',
    headline: 'Tia sáng nổi bật lễ đài, lưu giữ trọn cảm xúc ngày cưới.',
    description: 'Dàn Moving Head Beam SVT, đèn Par LED đánh nền và máy khói thực tế tại Lễ Tân Hôn.',
    highlights: ['Moving Head Beam SVT', 'Par LED & Máy khói lễ đài'],
    ctaLabel: 'Khám phá gói cưới hỏi',
    image: '/assets/aistudio/2aOboRHpxN3RKnXBAcxsymq5xEYuTDGpiey62nxY_f687b8c4.jpg',
    imageAlt:
      'Hình ảnh thi công thực tế sân khấu Lễ Tân Hôn Phạm Duy và Lê Mơ với đèn Moving Head Beam SVT và Par LED trong không gian rạp lụa',
    objectPosition: '44% 34%',
    category: EventCategory.WEDDING,
    lightingThemeId: LightingThemeId.WEDDING,
    recommendedPackageId: 'pkg-signature',
    parColors: ['#FEF3C7', '#FFFBEB', '#FBCFE8'],
    accentHex: '#FDE68A',
  },
  {
    id: 'corporate',
    index: '03',
    shortLabel: 'Sự kiện',
    eventTitle: 'Sự kiện · Ngoài trời',
    headline: 'Phủ âm mạnh mẽ và rõ nét cho quy mô hàng trăm khách mời.',
    description: 'Bàn Mixer kỹ thuật số MIDAS kết hợp cụm loa Line Array LC.AUDIO cho lễ kỷ niệm và sự kiện lớn.',
    highlights: ['Mixer kỹ thuật số MIDAS', 'Line Array & Sub đôi'],
    ctaLabel: 'Khám phá gói sự kiện',
    image: '/assets/aistudio/2aOboRHpx0REp4hOTmCgspT36sJ3aB6LSQJBta1Q_abbb7a13.jpg',
    imageAlt:
      'Hình ảnh thực tế hệ thống bàn Mixer số MIDAS và cụm loa Line Array LC.AUDIO phục vụ sự kiện ngoài trời đông khách mời',
    objectPosition: '54% 38%',
    category: EventCategory.CORPORATE,
    lightingThemeId: LightingThemeId.CORPORATE,
    recommendedPackageId: 'pkg-gala',
    parColors: ['#EF4444', '#2563EB', '#F59E0B'],
    accentHex: '#60A5FA',
  },
];
