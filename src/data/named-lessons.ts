import { confuseNote } from "./confuse";
import type { Flashcard, Lesson } from "../lib/types";
import { persistCardImage } from "../lib/pictures";

type NamedWord = {
  word: string;
  ipa: string;
  pos: string;
  back: string;
  example: string;
  exampleVi: string;
};

type NamedSpec = {
  id: string;
  titleVi: string;
  titleEn: string;
  topic: string;
  words: NamedWord[];
};

/** IPA is as supplied; do not rewrite. Vietnamese/examples from the seed lexicon or MyMemory. */
const SPECS: NamedSpec[] = [
  {
    id: "bai-1-1",
    titleVi: "Bài 1.1",
    titleEn: "Lesson 1.1",
    topic: "Âm /ʃ/ /ʒ/",
    words: [
      { word: "short", ipa: "/ʃɔːrt/", pos: "adj", back: "ngắn", example: "The movie was too short.", exampleVi: "Bộ phim quá ngắn." },
      { word: "shape", ipa: "/ʃeɪp/", pos: "n", back: "hình dạng", example: "A square is a shape.", exampleVi: "Hình vuông là một hình dạng." },
      { word: "English", ipa: "/ˈɪŋɡlɪʃ/", pos: "n", back: "Tiếng Anh", example: "She is learning English.", exampleVi: "Cô ấy đang học tiếng Anh." },
      { word: "vacation", ipa: "/veɪˈkeɪʃn/", pos: "n", back: "kỳ nghỉ", example: "We went on vacation last summer.", exampleVi: "Mùa hè năm ngoái, chúng tôi đã đi nghỉ." },
      { word: "vision", ipa: "/ˈvɪʒn/", pos: "n", back: "thị lực", example: "The doctor checked my vision.", exampleVi: "Bác sĩ đã kiểm tra thị lực của tôi." },
      { word: "usually", ipa: "/ˈjuːʒuəli/", pos: "adv", back: "thường", example: "She usually arrives early.", exampleVi: "Cô ấy thường đến sớm." },
      { word: "conclusion", ipa: "/kənˈkluːʒn/", pos: "n", back: "phần kết", example: "The story has a happy conclusion.", exampleVi: "Câu chuyện có một kết thúc có hậu." },
      { word: "garage", ipa: "/ɡəˈrɑːʒ/", pos: "n", back: "nhà để xe", example: "This is a garage.", exampleVi: "Đây là nhà để xe." },
      { word: "decisions", ipa: "/dɪˈsɪʒnz/", pos: "n", back: "quyết định", example: "She makes good decisions.", exampleVi: "Cô ấy đưa ra những quyết định sáng suốt." },
      { word: "delicious", ipa: "/dɪˈlɪʃəs/", pos: "adj", back: "Ngon", example: "This soup is delicious.", exampleVi: "Món súp này ngon quá." },
    ],
  },
  {
    id: "bai-2-1",
    titleVi: "Bài 2.1",
    titleEn: "Lesson 2.1",
    topic: "Âm /m/",
    words: [
      { word: "lamb", ipa: "/læm/", pos: "n", back: "thịt cừu", example: "The lamb is white.", exampleVi: "Con cừu non có màu trắng." },
      { word: "family", ipa: "/ˈfæməli/", pos: "n", back: "Gia đình", example: "I love my family.", exampleVi: "Tôi yêu gia đình mình." },
      { word: "movie", ipa: "/ˈmuːvi/", pos: "n", back: "phim điện ảnh", example: "We watched a movie.", exampleVi: "Chúng tôi đã xem một bộ phim." },
      { word: "sum", ipa: "/sʌm/", pos: "n", back: "tổng", example: "The sum is ten.", exampleVi: "Tổng là mười." },
      { word: "more", ipa: "/mɔːr/", pos: "det", back: "thêm", example: "I need more water.", exampleVi: "Tôi cần thêm nước." },
      { word: "arm", ipa: "/ɑːrm/", pos: "n", back: "cánh tay", example: "He broke his arm.", exampleVi: "Anh ấy gãy tay." },
      { word: "lamp", ipa: "/læmp/", pos: "n", back: "đèn", example: "Turn on the lamp.", exampleVi: "Hãy bật đèn." },
      { word: "mirror", ipa: "/ˈmɪrər/", pos: "n", back: "gương", example: "Look in the mirror.", exampleVi: "Hãy nhìn vào gương." },
      { word: "manage", ipa: "/ˈmænɪdʒ/", pos: "v", back: "quản lý", example: "She can manage the shop.", exampleVi: "Cô ấy có thể quản lý cửa hàng." },
      { word: "miss", ipa: "/mɪs/", pos: "v", back: "nhỡ", example: "I miss the bus.", exampleVi: "Tôi lỡ chuyến xe buýt." },
    ],
  },
  {
    id: "bai-2-2",
    titleVi: "Bài 2.2",
    titleEn: "Lesson 2.2",
    topic: "Âm /n/",
    words: [
      { word: "honest", ipa: "/ˈɑːnɪst/", pos: "adj", back: "thành thật", example: "He is honest.", exampleVi: "Anh ấy trung thực." },
      { word: "ignore", ipa: "/ɪɡˈnɔːr/", pos: "v", back: "bỏ qua", example: "Do not ignore the sign.", exampleVi: "Đừng bỏ qua biển báo." },
      { word: "son", ipa: "/sʌn/", pos: "n", back: "Con trai", example: "They have a young son.", exampleVi: "Họ có một cậu con trai nhỏ." },
      { word: "novel", ipa: "/ˈnɑːvl/", pos: "n", back: "tiểu thuyết", example: "I am reading a novel.", exampleVi: "Tôi đang đọc một cuốn tiểu thuyết." },
      { word: "never", ipa: "/ˈnevər/", pos: "adv", back: "không bao giờ", example: "She never arrives late.", exampleVi: "Cô ấy không bao giờ đến muộn." },
      { word: "pain", ipa: "/peɪn/", pos: "n", back: "cơn đau", example: "The pain is gone.", exampleVi: "Nỗi đau đã hết." },
      { word: "resign", ipa: "/rɪˈzaɪn/", pos: "v", back: "từ chức", example: "He will resign next week.", exampleVi: "Ông ấy sẽ từ chức vào tuần tới." },
      { word: "cinema", ipa: "/ˈsɪnəmə/", pos: "n", back: "rạp chiếu phim", example: "We are at the cinema.", exampleVi: "Chúng ta đang ở rạp chiếu phim." },
      { word: "town", ipa: "/taʊn/", pos: "n", back: "thị trấn", example: "The town is small.", exampleVi: "Thị trấn này nhỏ." },
      { word: "rain", ipa: "/reɪn/", pos: "n", back: "mưa", example: "The rain is heavy.", exampleVi: "Trời mưa to." },
    ],
  },
  {
    id: "bai-2-3",
    titleVi: "Bài 2.3",
    titleEn: "Lesson 2.3",
    topic: "Âm /ŋ/",
    words: [
      { word: "looking", ipa: "/ˈlʊkɪŋ/", pos: "v", back: "nhìn", example: "She is looking at the map.", exampleVi: "Cô ấy đang xem bản đồ." },
      { word: "anxious", ipa: "/ˈæŋkʃəs/", pos: "adj", back: "lo âu", example: "He feels anxious today.", exampleVi: "Hôm nay anh ấy cảm thấy lo lắng." },
      { word: "tangy", ipa: "/ˈtæŋi/", pos: "adj", back: "cay chua", example: "The sauce is tangy.", exampleVi: "Nước sốt có vị chua cay." },
      { word: "junk", ipa: "/dʒʌŋk/", pos: "n", back: "rác", example: "Throw away the junk.", exampleVi: "Vứt bỏ đồ rác." },
      { word: "banker", ipa: "/ˈbæŋkər/", pos: "n", back: "nhân viên ngân hàng", example: "She works as a banker.", exampleVi: "Cô ấy làm việc trong ngành ngân hàng." },
      { word: "writing", ipa: "/ˈraɪtɪŋ/", pos: "v", back: "viết", example: "He is writing a letter.", exampleVi: "Anh ấy đang viết thư." },
      { word: "sing", ipa: "/sɪŋ/", pos: "v", back: "hát", example: "They sing in the choir.", exampleVi: "Họ hát trong dàn hợp xướng." },
      { word: "living", ipa: "/ˈlɪvɪŋ/", pos: "v", back: "sống", example: "I am living in Hanoi.", exampleVi: "Tôi đang sống ở Hà Nội." },
      { word: "pink", ipa: "/pɪŋk/", pos: "adj", back: "hồng", example: "She wears a pink dress.", exampleVi: "Cô ấy mặc một chiếc váy màu hồng." },
      { word: "ceiling", ipa: "/ˈsiːlɪŋ/", pos: "n", back: "trần nhà", example: "The ceiling is white.", exampleVi: "Trần nhà màu trắng." },
    ],
  },
];

export const LESSON_1_1_ID = "bai-1-1";

function cardFromRow(lessonId: string, row: NamedWord): Flashcard {
  const slug = row.word.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const id = `seed-${lessonId}-${slug}`;
  const note = confuseNote(row.word);
  const card: Flashcard = {
    id,
    lessonId,
    front: row.word,
    pos: row.pos,
    phonetic: row.ipa,
    back: row.back,
    example: row.example,
    exampleVi: row.exampleVi,
    image: persistCardImage(`photo:${slug}`, row.word, id),
  };
  return note ? { ...card, confuse: note } : card;
}

export function isNamedLessonId(id: string) {
  return SPECS.some((spec) => spec.id === id);
}

export function namedLessons(): Lesson[] {
  return SPECS.map((spec, index) => ({
    id: spec.id,
    number: index + 1,
    titleVi: spec.titleVi,
    titleEn: spec.titleEn,
    level: "A1",
    topic: spec.topic,
    blurb: "Mười từ với phiên âm đã cho. Nghĩa, ví dụ và ảnh được điền sẵn — không cần gõ.",
    cards: spec.words.map((word) => cardFromRow(spec.id, word)),
  }));
}
