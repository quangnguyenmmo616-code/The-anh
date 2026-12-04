import type { Flashcard, Lesson } from "../lib/types";
import { confuseNote } from "./confuse";
import extraJson from "./extra-lessons.json";

function c(
  lessonId: string,
  slug: string,
  front: string,
  phonetic: string,
  back: string,
  example: string,
  exampleVi: string,
) {
  return {
    id: `${lessonId}-${slug}`,
    lessonId,
    front,
    phonetic,
    back,
    example,
    exampleVi,
    image: `ill:${slug}`,
  };
}

const coreLessons: Lesson[] = [
  {
    id: "chao-hoi",
    number: 1,
    titleVi: "Chào hỏi",
    titleEn: "Greetings",
    level: "A1",
    topic: "Giao tiếp hàng ngày",
    blurb: "Những câu chào, cảm ơn và tạm biệt dùng mỗi ngày.",
    cards: [
      c("chao-hoi", "hello", "Hello", "/həˈləʊ/", "Xin chào", "Hello, how are you?", "Xin chào, bạn khỏe không?"),
      c("chao-hoi", "hi", "Hi", "/haɪ/", "Chào (thân mật)", "Hi, I’m Quang.", "Chào, mình là Quang."),
      c("chao-hoi", "good-morning", "Good morning", "/ɡʊd ˈmɔːnɪŋ/", "Chào buổi sáng", "Good morning, everyone.", "Chào buổi sáng mọi người."),
      c("chao-hoi", "good-afternoon", "Good afternoon", "/ɡʊd ˌɑːftəˈnuːn/", "Chào buổi chiều", "Good afternoon, teacher.", "Chào buổi chiều, cô ạ."),
      c("chao-hoi", "good-evening", "Good evening", "/ɡʊd ˈiːvnɪŋ/", "Chào buổi tối", "Good evening. Welcome.", "Chào buổi tối. Chào mừng bạn."),
      c("chao-hoi", "goodbye", "Goodbye", "/ˌɡʊdˈbaɪ/", "Tạm biệt", "Goodbye, see you tomorrow.", "Tạm biệt, hẹn gặp lại ngày mai."),
      c("chao-hoi", "see-you", "See you later", "/siː ju ˈleɪtə/", "Hẹn gặp lại", "I have to go. See you later.", "Mình phải đi đây. Hẹn gặp lại."),
      c("chao-hoi", "thank-you", "Thank you", "/ˈθæŋk juː/", "Cảm ơn", "Thank you for your help.", "Cảm ơn bạn đã giúp đỡ."),
      c("chao-hoi", "youre-welcome", "You’re welcome", "/jɔː ˈwelkəm/", "Không có gì", "You’re welcome. Anytime.", "Không có gì. Lúc nào cũng được."),
      c("chao-hoi", "please", "Please", "/pliːz/", "Làm ơn / Vui lòng", "Can I have some water, please?", "Làm ơn cho tôi xin ít nước."),
      c("chao-hoi", "excuse-me", "Excuse me", "/ɪkˈskjuːz miː/", "Xin lỗi (gây chú ý)", "Excuse me, is this seat free?", "Xin lỗi, chỗ này còn trống không?"),
      c("chao-hoi", "nice-to-meet", "Nice to meet you", "/naɪs tə ˈmiːt juː/", "Rất vui được gặp bạn", "Nice to meet you. My name is Lan.", "Rất vui được gặp bạn. Mình tên Lan."),
      c("chao-hoi", "how-are-you", "How are you?", "/haʊ ər juː/", "Bạn khỏe không?", "How are you today?", "Hôm nay bạn khỏe không?"),
      c("chao-hoi", "im-fine", "I’m fine", "/aɪm faɪn/", "Tôi khỏe", "I’m fine, thank you.", "Tôi khỏe, cảm ơn."),
      c("chao-hoi", "whats-your-name", "What’s your name?", "/wɒts jɔː neɪm/", "Bạn tên gì?", "What’s your name?", "Bạn tên gì?"),
      c("chao-hoi", "my-name-is", "My name is", "/maɪ neɪm ɪz/", "Tên tôi là", "My name is Quang.", "Tên tôi là Quang."),
      c("chao-hoi", "yes", "Yes", "/jes/", "Vâng / Có", "Yes, please.", "Vâng, làm ơn."),
      c("chao-hoi", "no", "No", "/nəʊ/", "Không", "No, thank you.", "Không, cảm ơn."),
      c("chao-hoi", "sorry", "Sorry", "/ˈsɒri/", "Xin lỗi", "Sorry, I don’t understand.", "Xin lỗi, tôi không hiểu."),
      c("chao-hoi", "how-old", "How old are you?", "/haʊ əʊld ər juː/", "Bạn bao nhiêu tuổi?", "How old are you?", "Bạn bao nhiêu tuổi?"),
    ],
  },
  {
    id: "gia-dinh",
    number: 2,
    titleVi: "Gia đình",
    titleEn: "Family",
    level: "A1",
    topic: "Người thân",
    blurb: "Từ vựng về bố mẹ, anh chị em và người thân.",
    cards: [
      c("gia-dinh", "family", "Family", "/ˈfæməli/", "Gia đình", "I love my family.", "Tôi yêu gia đình mình."),
      c("gia-dinh", "mother", "Mother", "/ˈmʌðə/", "Mẹ", "My mother is a teacher.", "Mẹ tôi là giáo viên."),
      c("gia-dinh", "father", "Father", "/ˈfɑːðə/", "Bố / Cha", "My father cooks dinner.", "Bố tôi nấu bữa tối."),
      c("gia-dinh", "parents", "Parents", "/ˈpeərənts/", "Bố mẹ", "My parents live in Hanoi.", "Bố mẹ tôi sống ở Hà Nội."),
      c("gia-dinh", "brother", "Brother", "/ˈbrʌðə/", "Anh / em trai", "I have one older brother.", "Tôi có một người anh trai."),
      c("gia-dinh", "sister", "Sister", "/ˈsɪstə/", "Chị / em gái", "Her sister is a student.", "Chị cô ấy là học sinh."),
      c("gia-dinh", "son", "Son", "/sʌn/", "Con trai", "They have a young son.", "Họ có một cậu con trai nhỏ."),
      c("gia-dinh", "daughter", "Daughter", "/ˈdɔːtə/", "Con gái", "Their daughter is five.", "Con gái họ được năm tuổi."),
      c("gia-dinh", "husband", "Husband", "/ˈhʌzbənd/", "Chồng", "Her husband works nearby.", "Chồng cô ấy làm việc gần đây."),
      c("gia-dinh", "wife", "Wife", "/waɪf/", "Vợ", "His wife is very kind.", "Vợ anh ấy rất tốt bụng."),
      c("gia-dinh", "grandmother", "Grandmother", "/ˈɡrænmʌðə/", "Bà", "My grandmother tells stories.", "Bà tôi hay kể chuyện."),
      c("gia-dinh", "grandfather", "Grandfather", "/ˈɡrænfɑːðə/", "Ông", "My grandfather drinks tea.", "Ông tôi uống trà."),
      c("gia-dinh", "baby", "Baby", "/ˈbeɪbi/", "Em bé", "The baby is sleeping.", "Em bé đang ngủ."),
      c("gia-dinh", "uncle", "Uncle", "/ˈʌŋkl/", "Chú / Bác", "My uncle lives nearby.", "Chú tôi sống gần đây."),
      c("gia-dinh", "aunt", "Aunt", "/ɑːnt/", "Cô / Dì", "Her aunt is a doctor.", "Dì cô ấy là bác sĩ."),
      c("gia-dinh", "cousin", "Cousin", "/ˈkʌzn/", "Anh chị em họ", "I have two cousins.", "Tôi có hai anh chị em họ."),
      c("gia-dinh", "child", "Child", "/tʃaɪld/", "Đứa trẻ / Con", "They have one child.", "Họ có một đứa con."),
      c("gia-dinh", "children", "Children", "/ˈtʃɪldrən/", "Trẻ em / Các con", "The children are at school.", "Bọn trẻ đang ở trường."),
      c("gia-dinh", "friend", "Friend", "/frend/", "Bạn bè", "He is my best friend.", "Anh ấy là bạn thân của tôi."),
      c("gia-dinh", "people", "People", "/ˈpiːpl/", "Người / Mọi người", "Many people live here.", "Nhiều người sống ở đây."),
    ],
  },
  {
    id: "an-uong",
    number: 3,
    titleVi: "Ăn uống",
    titleEn: "Food & drink",
    level: "A1",
    topic: "Bữa ăn",
    blurb: "Đồ ăn, thức uống và cách nói đói, ngon.",
    cards: [
      c("an-uong", "breakfast", "Breakfast", "/ˈbrekfəst/", "Bữa sáng", "I eat breakfast at seven.", "Tôi ăn sáng lúc bảy giờ."),
      c("an-uong", "lunch", "Lunch", "/lʌntʃ/", "Bữa trưa", "Let’s have lunch together.", "Mình ăn trưa cùng nhau nhé."),
      c("an-uong", "dinner", "Dinner", "/ˈdɪnə/", "Bữa tối", "Dinner is ready.", "Bữa tối đã xong rồi."),
      c("an-uong", "water", "Water", "/ˈwɔːtə/", "Nước", "Can I have some water?", "Cho tôi xin ít nước được không?"),
      c("an-uong", "coffee", "Coffee", "/ˈkɒfi/", "Cà phê", "I drink coffee in the morning.", "Buổi sáng tôi uống cà phê."),
      c("an-uong", "tea", "Tea", "/tiː/", "Trà", "Would you like some tea?", "Bạn uống trà chứ?"),
      c("an-uong", "rice", "Rice", "/raɪs/", "Cơm / Gạo", "We eat rice every day.", "Chúng tôi ăn cơm mỗi ngày."),
      c("an-uong", "bread", "Bread", "/bred/", "Bánh mì", "This bread is fresh.", "Ổ bánh mì này còn nóng."),
      c("an-uong", "chicken", "Chicken", "/ˈtʃɪkɪn/", "Gà", "I would like chicken and rice.", "Tôi muốn gà với cơm."),
      c("an-uong", "fruit", "Fruit", "/fruːt/", "Trái cây", "Eat more fruit.", "Hãy ăn nhiều trái cây hơn."),
      c("an-uong", "delicious", "Delicious", "/dɪˈlɪʃəs/", "Ngon", "This soup is delicious.", "Món súp này ngon quá."),
      c("an-uong", "hungry", "I’m hungry", "/aɪm ˈhʌŋɡri/", "Tôi đói", "I’m hungry. Let’s eat.", "Tôi đói rồi. Mình ăn đi."),
      c("an-uong", "milk", "Milk", "/mɪlk/", "Sữa", "I drink milk at breakfast.", "Tôi uống sữa lúc ăn sáng."),
      c("an-uong", "noodles", "Noodles", "/ˈnuːdlz/", "Mì", "I like noodles for lunch.", "Tôi thích ăn mì buổi trưa."),
      c("an-uong", "fish", "Fish", "/fɪʃ/", "Cá", "We eat fish on Friday.", "Thứ sáu chúng tôi ăn cá."),
      c("an-uong", "vegetable", "Vegetable", "/ˈvedʒtəbl/", "Rau củ", "Eat more vegetables.", "Hãy ăn nhiều rau hơn."),
      c("an-uong", "thirsty", "I’m thirsty", "/aɪm ˈθɜːsti/", "Tôi khát", "I’m thirsty. I need water.", "Tôi khát. Tôi cần nước."),
      c("an-uong", "menu", "Menu", "/ˈmenjuː/", "Thực đơn", "Can I see the menu?", "Cho tôi xem thực đơn được không?"),
      c("an-uong", "bill", "Bill", "/bɪl/", "Hóa đơn", "Can I have the bill, please?", "Làm ơn cho tôi hóa đơn."),
      c("an-uong", "eat", "Eat", "/iːt/", "Ăn", "Let’s eat together.", "Mình ăn cùng nhau nhé."),
    ],
  },
  {
    id: "thoi-gian",
    number: 4,
    titleVi: "Thời gian",
    titleEn: "Time & days",
    level: "A1",
    topic: "Ngày và giờ",
    blurb: "Hôm nay, ngày mai, buổi sáng và hỏi mấy giờ.",
    cards: [
      c("thoi-gian", "today", "Today", "/təˈdeɪ/", "Hôm nay", "Today is a busy day.", "Hôm nay là một ngày bận."),
      c("thoi-gian", "tomorrow", "Tomorrow", "/təˈmɒrəʊ/", "Ngày mai", "See you tomorrow.", "Hẹn gặp lại ngày mai."),
      c("thoi-gian", "yesterday", "Yesterday", "/ˈjestədeɪ/", "Hôm qua", "I stayed home yesterday.", "Hôm qua tôi ở nhà."),
      c("thoi-gian", "morning", "Morning", "/ˈmɔːnɪŋ/", "Buổi sáng", "I run in the morning.", "Buổi sáng tôi chạy bộ."),
      c("thoi-gian", "evening", "Evening", "/ˈiːvnɪŋ/", "Buổi tối", "We talk in the evening.", "Buổi tối chúng tôi trò chuyện."),
      c("thoi-gian", "what-time", "What time is it?", "/wɒt taɪm ɪz ɪt/", "Mấy giờ rồi?", "Sorry, what time is it?", "Xin lỗi, mấy giờ rồi?"),
      c("thoi-gian", "oclock", "O’clock", "/əˈklɒk/", "Giờ đúng", "It’s seven o’clock.", "Bây giờ là bảy giờ đúng."),
      c("thoi-gian", "week", "Week", "/wiːk/", "Tuần", "I work five days a week.", "Tôi làm việc năm ngày một tuần."),
      c("thoi-gian", "weekend", "Weekend", "/ˌwiːkˈend/", "Cuối tuần", "The weekend is for family.", "Cuối tuần dành cho gia đình."),
      c("thoi-gian", "work", "Work", "/wɜːk/", "Làm việc / Công việc", "I work from home.", "Tôi làm việc ở nhà."),
      c("thoi-gian", "sleep", "Sleep", "/sliːp/", "Ngủ", "I sleep at ten.", "Tôi đi ngủ lúc mười giờ."),
      c("thoi-gian", "wake-up", "Wake up", "/weɪk ʌp/", "Thức dậy", "I wake up at six.", "Tôi thức dậy lúc sáu giờ."),
      c("thoi-gian", "hour", "Hour", "/ˈaʊə/", "Giờ (khoảng thời gian)", "The class is one hour.", "Buổi học dài một giờ."),
      c("thoi-gian", "minute", "Minute", "/ˈmɪnɪt/", "Phút", "Wait five minutes.", "Đợi năm phút."),
      c("thoi-gian", "night", "Night", "/naɪt/", "Ban đêm", "Good night.", "Chúc ngủ ngon."),
      c("thoi-gian", "monday", "Monday", "/ˈmʌndeɪ/", "Thứ hai", "I work on Monday.", "Thứ hai tôi đi làm."),
      c("thoi-gian", "friday", "Friday", "/ˈfraɪdeɪ/", "Thứ sáu", "Friday is my favorite day.", "Thứ sáu là ngày tôi thích nhất."),
      c("thoi-gian", "month", "Month", "/mʌnθ/", "Tháng", "This month is busy.", "Tháng này rất bận."),
      c("thoi-gian", "year", "Year", "/jɪə/", "Năm", "I am twenty this year.", "Năm nay tôi hai mươi tuổi."),
      c("thoi-gian", "now", "Now", "/naʊ/", "Bây giờ", "I am busy now.", "Bây giờ tôi đang bận."),
    ],
  },
  {
    id: "di-lai",
    number: 5,
    titleVi: "Đi lại",
    titleEn: "Getting around",
    level: "A2",
    topic: "Nơi chốn & đường đi",
    blurb: "Nhà, trường, chợ và cách chỉ đường đơn giản.",
    cards: [
      c("di-lai", "where", "Where", "/weə/", "Ở đâu", "Where is the market?", "Chợ ở đâu?"),
      c("di-lai", "home", "Home", "/həʊm/", "Nhà", "I’m going home now.", "Bây giờ tôi về nhà."),
      c("di-lai", "school", "School", "/skuːl/", "Trường học", "The school is near here.", "Trường học ở gần đây."),
      c("di-lai", "market", "Market", "/ˈmɑːkɪt/", "Chợ", "She buys fruit at the market.", "Cô ấy mua trái cây ở chợ."),
      c("di-lai", "bus", "Bus", "/bʌs/", "Xe buýt", "Let’s take the bus.", "Mình đi xe buýt nhé."),
      c("di-lai", "taxi", "Taxi", "/ˈtæksi/", "Taxi", "Call a taxi, please.", "Làm ơn gọi một chiếc taxi."),
      c("di-lai", "walk", "Walk", "/wɔːk/", "Đi bộ", "I walk to school.", "Tôi đi bộ đến trường."),
      c("di-lai", "turn-left", "Turn left", "/tɜːn left/", "Rẽ trái", "Turn left at the lights.", "Rẽ trái ở đèn giao thông."),
      c("di-lai", "turn-right", "Turn right", "/tɜːn raɪt/", "Rẽ phải", "Turn right after the shop.", "Rẽ phải sau cửa hàng."),
      c("di-lai", "straight", "Go straight", "/ɡəʊ streɪt/", "Đi thẳng", "Go straight for two blocks.", "Đi thẳng thêm hai dãy phố."),
      c("di-lai", "near", "Near", "/nɪə/", "Gần", "The cafe is near my house.", "Quán cà phê gần nhà tôi."),
      c("di-lai", "far", "Far", "/fɑː/", "Xa", "The station is not far.", "Nhà ga không xa."),
      c("di-lai", "map", "Map", "/mæp/", "Bản đồ", "Look at the map.", "Hãy nhìn bản đồ."),
      c("di-lai", "street", "Street", "/striːt/", "Đường phố", "This street is very busy.", "Con đường này rất đông."),
      c("di-lai", "station", "Station", "/ˈsteɪʃn/", "Nhà ga", "The station is over there.", "Nhà ga ở đằng kia."),
      c("di-lai", "airport", "Airport", "/ˈeəpɔːt/", "Sân bay", "We go to the airport.", "Chúng tôi ra sân bay."),
      c("di-lai", "left", "Left", "/left/", "Bên trái", "The shop is on the left.", "Cửa hàng ở bên trái."),
      c("di-lai", "right", "Right", "/raɪt/", "Bên phải", "My house is on the right.", "Nhà tôi ở bên phải."),
      c("di-lai", "stop", "Stop", "/stɒp/", "Dừng lại", "Please stop here.", "Làm ơn dừng ở đây."),
      c("di-lai", "here", "Here", "/hɪə/", "Ở đây", "I live here.", "Tôi sống ở đây."),
    ],
  },
];

function decorateCard(card: Flashcard): Flashcard {
  const note = confuseNote(card.front);
  return note ? { ...card, confuse: note } : card;
}

function decorateLesson(lesson: Lesson, number: number): Lesson {
  return {
    ...lesson,
    number,
    cards: lesson.cards.map(decorateCard),
  };
}

export const lessons: Lesson[] = [
  ...coreLessons.map((lesson, index) => decorateLesson(lesson, index + 1)),
  ...(extraJson as Lesson[]).map((lesson, index) => decorateLesson(lesson, coreLessons.length + index + 1)),
];

export const seedLessons = lessons;

export function allCardsOf(list: Lesson[]) {
  return list.flatMap((lesson) => lesson.cards);
}

export function getLessonFrom(list: Lesson[], id: string) {
  return list.find((lesson) => lesson.id === id);
}

export const allCards = allCardsOf(lessons);

export function getLesson(id: string) {
  return getLessonFrom(lessons, id);
}
