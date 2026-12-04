#!/usr/bin/env python3
from pathlib import Path

OUT = Path(__file__).parent / "vocab" / "03-more.tsv"


ERRORS = []


def block(topic: str, level: str, pos: str, en: str, vi: str):
    words = en.split()
    meanings = vi.split("|")
    if len(words) != len(meanings):
        ERRORS.append(f"{topic}: {len(words)} words / {len(meanings)} meanings")
        n = min(len(words), len(meanings))
        words, meanings = words[:n], meanings[:n]
    return [(w.replace("_", " "), pos, m.strip(), level, topic) for w, m in zip(words, meanings)]


DATA = []
DATA += block("Hành động thêm 1", "A2", "v",
    "achieve fail succeed attempt struggle suffer enjoy_v prefer_v refuse_v admit deny hide show reveal cover uncover search seek hunt gather collect",
    "đạt được|thất bại|thành công|cố gắng|vật lộn|chịu đựng|thưởng thức|thích hơn|từ chối|thừa nhận|phủ nhận|giấu|cho xem|tiết lộ|che|lột mở|tìm kiếm|tìm|săn|thu thập|sưu tầm")
DATA += block("Hành động thêm 2", "A2", "v",
    "deliver receive pack unpack load unload fill empty_v lock unlock knock ring_v press touch hug kiss smile laugh cry shout whisper",
    "giao|nhận|đóng gói|mở gói|chất hàng|dỡ hàng|làm đầy|làm trống|khóa|mở khóa|gõ|rung chuông|nhấn|chạm|ôm|hôn|cười|cười to|khóc|la|thì thầm")
DATA += block("Hành động thêm 3", "A2", "v",
    "drive ride fly sail_v park_v crash repair_v paint print copy paste download upload install update delete type click scroll zoom record",
    "lái|cưỡi|bay|chèo thuyền|đỗ xe|va chạm|sửa|sơn|in|sao chép|dán|tải xuống|tải lên|cài đặt|cập nhật|xóa|gõ|nhấp|cuộn|phóng to|ghi")
DATA += block("Hành động thêm 4", "A2", "v",
    "apply attend graduate_v train_v hire fire promote retire sign stamp seal wrap unwrap fold unfold iron sew knit weave spin",
    "nộp đơn|tham dự|tốt nghiệp|đào tạo|thuê người|sa thải|thăng chức|nghỉ hưu|ký|đóng dấu|niêm|gói|mở gói|gấp|mở ra|ủi|may|đan|dệt|se")
DATA += block("Hành động thêm 5", "A2", "v",
    "plant_v grow_v water_v harvest hunt_v fish_v feed water_plants dig bury plant_seed bloom fade wilt water_garden mow rake sweep polish vacuum",
    "trồng|trồng lớn|tưới|thu hoạch|săn|câu cá|cho ăn|tưới cây|đào|chôn|gieo hạt|nở|tàn|héo|tưới vườn|cắt cỏ|cào|quét|đánh bóng|hút bụi")
DATA += block("Tính từ thêm 1", "A2", "adj",
    "wide narrow thick thin deep shallow steep flat smooth rough sharp blunt sticky dry_adj wet_adj empty_adj crowded silent peaceful violent",
    "rộng|hẹp|dày|mỏng|sâu|nông|dốc|phẳng|mịn|nhám|sắc|cùn|dính|khô ráo|ướt át|trống rỗng|đông đúc|im lặng|yên bình|bạo lực")
DATA += block("Tính từ thêm 2", "A2", "adj",
    "legal illegal formal informal public_adj private_adj local global national international urban rural industrial agricultural digital analog official unofficial original fake",
    "hợp pháp|bất hợp pháp|trang trọng|thân mật|công cộng|riêng|địa phương|toàn cầu|quốc gia|quốc tế|đô thị|nông thôn|công nghiệp|nông nghiệp|số|tương tự|chính thức|không chính thức|gốc|giả")
DATA += block("Tính từ thêm 3", "A2", "adj",
    "positive negative active_adj passive direct indirect complete incomplete regular irregular frequent rare_adj sudden gradual temporary permanent previous next current former",
    "tích cực|tiêu cực|chủ động|thụ động|trực tiếp|gián tiếp|đầy đủ|chưa đủ|đều đặn|bất quy tắc|thường xuyên|hiếm khi|đột ngột|từ từ|tạm thời|vĩnh viễn|trước đó|tiếp theo|hiện thời|cũ trước")
DATA += block("Tính từ thêm 4", "A2", "adj",
    "obvious hidden secret famous unknown popular unpopular familiar strange typical unusual ordinary extraordinary average extreme slight severe mild_adj serious_adj minor_adj",
    "rõ ràng|ẩn|bí mật|nổi tiếng|vô danh|phổ biến|không được ưa|quen|lạ|điển hình|bất thường|bình thường|phi thường|trung bình|cực đoan|nhẹ|nghiêm trọng|nhẹ nhàng|nghiêm túc|nhỏ")
DATA += block("Khoa học", "A2", "n",
    "science chemistry physics biology math_n experiment lab research_n theory_n formula element atom molecule cell gene energy_n force gravity magnet electricity",
    "khoa học|hóa học|vật lý|sinh học|toán học|thí nghiệm|phòng thí nghiệm|nghiên cứu|lý thuyết|công thức|nguyên tố|nguyên tử|phân tử|tế bào|gen|năng lượng|lực|trọng lực|nam châm|điện")
DATA += block("Cơ thể thêm", "A2", "n",
    "brain lung liver kidney muscle nerve throat chest shoulder wrist ankle knee elbow chin cheek forehead eyebrow eyelash beard mustache",
    "não|phổi|gan|thận|cơ|dây thần kinh|cổ họng|ngực|vai|cổ tay|mắt cá|đầu gối|khuỷu tay|cằm|má|trán|lông mày|lông mi|râu|ria")
DATA += block("Quần áo thêm", "A2", "n",
    "sweater hoodie jeans shorts pajamas underwear swimsuit raincoat umbrella gloves mittens helmet cap sandals slippers heels sneakers suit_n vest pajamas_n",
    "áo len|áo hoodie|quần jeans|quần ngắn|đồ ngủ|đồ lót|đồ bơi|áo mưa|ô|găng tay|bao tay|mũ bảo hiểm|mũ lưỡi trai|dép xăng đan|dép lê|giày cao gót|giày thể thao|bộ vest|áo ghi lê|đồ ngủ")
DATA += block("Đồ vật nhà", "A2", "n",
    "sofa couch pillow blanket curtain carpet rug shelf drawer closet wardrobe hanger towel soap shampoo toothbrush toothpaste comb brush_n scissors needle",
    "ghế sofa|ghế dài|gối|chăn|rèm|thảm|thảm nhỏ|kệ|ngăn kéo|tủ quần áo|tủ áo|móc treo|khăn tắm|xà phòng|dầu gội|bàn chải đánh răng|kem đánh răng|lược|chải|kéo|kim")
DATA += block("Nhà bếp thêm", "A2", "n",
    "bowl spoon pan pot kettle microwave toaster blender fridge_n freezer dishwasher cupboard napkin tray lid bottle jar can_n packet box",
    "bát|thìa|chảo|nồi|ấm|lò vi sóng|máy nướng bánh|máy xay|tủ lạnh|tủ đông|máy rửa bát|tủ bếp|khăn giấy|khay|nắp|chai|lọ|lon|gói|hộp")
DATA += block("Thức ăn thêm 2", "A2", "n",
    "potato tomato onion garlic pepper carrot cabbage lettuce bean pea mushroom corn wheat flour_n honey jam yogurt cream sauce vinegar",
    "khoai tây|cà chua|hành|tỏi|tiêu|cà rốt|bắp cải|xà lách|đậu|đậu Hà Lan|nấm|ngô|lúa mì|bột mì|mật ong|mứt|sữa chua|kem sữa|nước sốt|giấm")
DATA += block("Thức ăn thêm 3", "A2", "n",
    "beef pork lamb steak ham bacon sausage shrimp crab lobster squid nut almond peanut walnut coconut pineapple watermelon strawberry cherry",
    "thịt bò|thịt lợn|thịt cừu|bít tết|giăm bông|thịt xông khói|xúc xích|tôm|cua|tôm hùm|mực|hạt|hạnh nhân|lạc|óc chó|dừa|dứa|dưa hấu|dâu|anh đào")
DATA += block("Đồ uống", "A1", "n",
    "drink beverage soda lemonade smoothie shake wine beer whisky cocktail lemonade_n water_bottle tea_cup coffee_cup milkshake cocoa juice_n nectar syrup ice_n",
    "đồ uống|thức uống|nước ngọt|nước chanh|sinh tố|sữa lắc|rượu vang|bia|rượu whisky|cocktail|nước chanh mát|chai nước|tách trà|tách cà phê|sữa lắc đặc|ca cao|nước ép|mật hoa|siro|đá")
DATA += block("Thời gian thêm 2", "A2", "n",
    "january february march april may_n june july august september october november december spring summer autumn winter weekday workday overnight",
    "tháng một|tháng hai|tháng ba|tháng tư|tháng năm|tháng sáu|tháng bảy|tháng tám|tháng chín|tháng mười|tháng mười một|tháng mười hai|mùa xuân|mùa hè|mùa thu|mùa đông|ngày trong tuần|ngày làm việc|qua đêm")
DATA += block("Ngày trong tuần", "A1", "n",
    "sunday tuesday wednesday thursday saturday weekday_n weekend_n fortnight tonight yesterday_n tomorrow_n today_n recently currently previously eventually finally",
    "chủ nhật|thứ ba|thứ tư|thứ năm|thứ bảy|ngày thường|cuối tuần|hai tuần|tối nay|hôm qua|ngày mai|hôm nay|gần đây|hiện nay|trước đây|cuối cùng rồi|cuối cùng")
DATA += block("Số thêm", "A1", "n",
    "zero sixteen seventeen eighteen nineteen sixty seventy eighty ninety thousand million billion pair dozen_n half_n third quarter_n percent average_n total_n",
    "không|mười sáu|mười bảy|mười tám|mười chín|sáu mươi|bảy mươi|tám mươi|chín mươi|nghìn|triệu|tỷ|một cặp|tá|một nửa|một phần ba|một phần tư|phần trăm|trung bình|tổng số")
DATA += block("Trường thêm 2", "A2", "n",
    "classroom blackboard chalk pencil_case backpack locker cafeteria playground textbook workbook chapter page_n paragraph sentence grammar vocabulary spelling pronunciation accent",
    "phòng học|bảng đen|phấn|hộp bút|balo|tủ đồ|căng tin|sân chơi|sách giáo khoa|sách bài tập|chương|trang|đoạn|câu|ngữ pháp|từ vựng|chính tả|phát âm|giọng")
DATA += block("Ngôn ngữ", "A2", "n",
    "word phrase sentence_n meaning translation dictionary_n alphabet letter_n syllable vowel consonant noun verb adjective adverb preposition pronoun conjunction article_n tense",
    "từ|cụm từ|câu|nghĩa|bản dịch|từ điển|bảng chữ cái|chữ cái|âm tiết|nguyên âm|phụ âm|danh từ|động từ|tính từ|trạng từ|giới từ|đại từ|liên từ|mạo từ|thì")
DATA += block("Văn phòng", "A2", "n",
    "office_n desk_n chair_n computer_n printer scanner photocopier stapler clip folder_n envelope_n stamp_n mail meeting agenda minutes deadline_n project_n report_n",
    "văn phòng|bàn làm việc|ghế văn phòng|máy tính|máy in|máy quét|máy photocopy|dập ghim|kẹp|thư mục|phong bì|tem|thư|cuộc họp|chương trình họp|biên bản|hạn chót|dự án|báo cáo")
DATA += block("Pháp luật", "A2", "n",
    "law_n court judge lawyer crime criminal police_n prison evidence trial verdict fine_n contract agreement rule_n right_n duty_n justice punishment",
    "luật pháp|tòa án|thẩm phán|luật sư|tội phạm|tội phạm nhân|cảnh sát|nhà tù|bằng chứng|phiên tòa|phán quyết|tiền phạt|hợp đồng|thỏa thuận|quy tắc|quyền lợi|nghĩa vụ|công lý|hình phạt")
DATA += block("Kinh tế", "A2", "n",
    "economy market_n trade business company factory_n product service demand supply inflation recession growth value worth wealth poverty industry agriculture",
    "kinh tế|thị trường|thương mại|kinh doanh|công ty|nhà máy|sản phẩm|dịch vụ|nhu cầu|cung|lạm phát|suy thoái|tăng trưởng|giá trị|đáng giá|sự giàu có|nghèo đói|công nghiệp|nông nghiệp")
DATA += block("Chính trị", "A2", "n",
    "politics party_n president minister parliament senate council_n campaign policy tax_n budget_n vote_n voter citizen_n nation_n border_n army navy airforce",
    "chính trị|đảng|tổng thống|bộ trưởng|quốc hội|thượng viện|hội đồng|chiến dịch|chính sách|thuế khóa|ngân sách nhà nước|lá phiếu|cử tri|công dân|quốc gia|biên giới|quân đội|hải quân|không quân")
DATA += block("Truyền thông", "A2", "n",
    "media newspaper magazine journal article_n headline journalist reporter editor publisher broadcast channel program advertisement commercial poster banner headline_n interview",
    "truyền thông|báo|tạp chí|tạp chí chuyên ngành|bài báo|tựa đề|nhà báo|phóng viên|biên tập|nhà xuất bản|phát sóng|kênh|chương trình|quảng cáo|mẩu quảng cáo|áp phích|băng rôn|tiêu đề|phỏng vấn")
DATA += block("Gia đình thêm 2", "A2", "n",
    "ancestor descendant twin orphan widow widower fiance fiancee inlaws godparent godchild nanny babysitter generation_n heritage tradition custom ritual ceremony",
    "tổ tiên|con cháu|sinh đôi|trẻ mồ côi|góa phụ|góa chồng|chồng sắp cưới|vợ sắp cưới|bên thông gia|bố mẹ đỡ đầu|con đỡ đầu|bảo mẫu|người trông trẻ|thế hệ|di sản|truyền thống|phong tục|nghi lễ|lễ nghi")
DATA += block("Tính cách", "A2", "adj",
    "confident shy_adj outgoing calm_adj anxious optimistic pessimistic realistic stubborn flexible loyal reliable independent dependent mature immature creative curious ambitious",
    "tự tin|nhút nhát|hướng ngoại|bình tĩnh|lo âu|lạc quan|bi quan|thực tế|bướng|linh hoạt|trung thành|đáng tin|độc lập|phụ thuộc|chín chắn|chưa chín|sáng tạo|tò mò|tham vọng")
DATA += block("Mức độ", "A2", "adv",
    "completely totally extremely highly fairly rather slightly barely hardly nearly exactly approximately especially generally particularly mainly mostly partly fully",
    "hoàn toàn|toàn bộ|cực kỳ|rất cao|khá là|hơi|một chút|vừa đủ|hầu như không|gần như|chính xác|xấp xỉ|đặc biệt|nói chung|nhất là|chủ yếu|phần lớn|một phần|đầy đủ")
DATA += block("Động từ nghĩ", "A2", "v",
    "consider expect assume suppose doubt realize recognize recall remind ignore avoid_v face_v deal handle cope manage_v risk dare hesitate regret_v",
    "cân nhắc|kỳ vọng|giả định|cho là|nghi ngờ|nhận ra|nhận diện|hồi tưởng|nhắc|bỏ qua|tránh né|đối mặt|giải quyết|xử lý|chịu đựng|xoay xở|liều|dám|do dự|hối tiếc")
DATA += block("Động từ nói", "A2", "v",
    "mention remark comment state claim argue_v insist confirm deny_v confess persuade convince negotiate debate interview_v translate interpret summarize quote",
    "đề cập|nhận xét|bình luận|nêu|khẳng định|tranh luận|nài nỉ|xác nhận|phủ nhận|thú nhận|thuyết phục|làm tin|thương lượng|tranh biện|phỏng vấn|dịch|phiên dịch|tóm tắt|trích")
DATA += block("Động từ cảm", "A2", "v",
    "adore admire respect appreciate blame accuse punish reward comfort encourage discourage disappoint impress amaze shock scare annoy bore excite",
    "yêu mến|ngưỡng mộ|tôn trọng|trân trọng|đổ lỗi|buộc tội|trừng phạt|thưởng|an ủi|động viên|làm nản|làm thất vọng|gây ấn tượng|làm kinh ngạc|gây sốc|làm sợ|làm bực|làm chán|làm hào hứng")
DATA += block("Thiên nhiên thêm 2", "A2", "n",
    "breeze gale mist dew frost hail rainbow sunset sunrise horizon shore cliff dune swamp marsh reef glacier iceberg crater canyon",
    "làn gió|gió mạnh|mù nhẹ|sương mai|sương giá|mưa đá|cầu vồng|hoàng hôn|bình minh|đường chân trời|bờ|vách đá|cồn cát|đầm lầy|đầm|rạn san hô|sông băng|tảng băng|miệng núi lửa|hẻm núi")
DATA += block("Động vật thêm", "A2", "n",
    "rabbit goat deer fox wolf eagle owl duck goose turkey hen rooster parrot penguin kangaroo koala crocodile turtle frog spider",
    "thỏ|dê|hươu|cáo|sói|đại bàng|cú|vịt|ngỗng|gà tây|gà mái|gà trống|vẹt|chim cánh cụt|kangaroo|koala|cá sấu|rùa|ếch|nhện")
DATA += block("Côn trùng", "A2", "n",
    "ant bee butterfly mosquito fly_n beetle worm snail slug moth cricket locust wasp hornet flea tick louse caterpillar cocoon hive",
    "kiến|ong|bướm|muỗi|ruồi|bọ cánh cứng|giun|ốc sên|sên trần|bướm đêm|dế|châu chấu|ong bắp cày|ong vò vẽ|bọ chét|ve|chấy|sâu bướm|kén|tổ ong")
DATA += block("Cây cối", "A2", "n",
    "oak pine bamboo palm maple willow cedar fir moss fern cactus rose lily tulip daisy sunflower orchid vine bush hedge",
    "sồi|thông|tre|cọ|thích|liễu|tuyết tùng|linh sam|rêu|dương xỉ|xương rồng|hoa hồng|hoa huệ|tulip|cúc|hướng dương|lan|dây leo|bụi cây|hàng rào cây")
DATA += block("Nghề thêm", "A2", "n",
    "plumber electrician mechanic carpenter_n painter photographer journalist_n translator interpreter accountant lawyer_n dentist pharmacist vet architect designer programmer manager secretary receptionist",
    "thợ ống nước|thợ điện|thợ máy|thợ mộc|thợ sơn|nhiếp ảnh gia|nhà báo|biên dịch|phiên dịch viên|kế toán|luật sư|nha sĩ|dược sĩ|bác sĩ thú y|kiến trúc sư|nhà thiết kế|lập trình viên|quản lý|thư ký|lễ tân")
DATA += block("Trường học động từ", "A2", "v",
    "enroll register revise review underline highlight memorize recite present_v submit draft edit proofread calculate_v experiment_v observe analyze conclude",
    "ghi danh|đăng ký|ôn|xem lại|gạch chân|tô vàng|học thuộc|đọc thuộc|trình bày|nộp|nháp|sửa bài|đọc lại|tính toán|thí nghiệm|quan sát|phân tích|kết luận")
DATA += block("Du lịch thêm", "A2", "n",
    "departure arrival delay_n cancel_n boarding gate_n terminal runway platform platform_n ferry subway metro tram cable_car hitchhike itinerary destination landmark",
    "khởi hành|đến nơi|chậm chuyến|hủy chuyến|lên tàu|cổng|nhà ga sân bay|đường băng|sân ga|ke ga|phà|tàu điện ngầm|metro|tàu điện|cáp treo|đi nhờ|lịch trình|điểm đến|địa danh")
DATA += block("Sức khỏe thêm", "A2", "n",
    "symptom diagnosis prescription allergy asthma diabetes cancer fever_n cough_n bruise fracture bandage injection vaccine vitamin calorie protein vitamin_n mineral calcium",
    "triệu chứng|chẩn đoán|đơn thuốc|dị ứng|hen|tiểu đường|ung thư|cơn sốt|cơn ho|vết bầm|gãy xương|băng gạc|mũi tiêm|vắc-xin|vitamin|calo|chất đạm|dinh dưỡng tố|khoáng chất|canxi")
DATA += block("Cảm xúc động từ 2", "A2", "v",
    "cheer celebrate mourn grieve complain_v protest demand request beg plead demand_v insist_v yield surrender resign quit retire_v volunteer donate",
    "cổ vũ|ăn mừng|để tang|đau buồn|phàn nàn|phản đối|đòi|yêu cầu|cầu xin|nài nỉ|đòi hỏi|khăng khăng|nhường|đầu hàng|từ chức|bỏ|nghỉ hưu|tình nguyện|quyên góp")
DATA += block("Tính từ mô tả", "A2", "adj",
    "tiny huge enormous vast miniature compact portable mobile stable unstable solid_adj liquid_adj frozen melted boiled roasted fried baked raw cooked",
    "tí hon|khổng lồ|lớn lao|rộng lớn|thu nhỏ|gọn|xách tay|di động|ổn định|bất ổn|rắn|lỏng|đông lạnh|tan chảy|luộc chín|quay chín|chiên|nướng|sống|chín")
DATA += block("Giao tiếp", "A2", "n",
    "conversation discussion argument debate_n speech lecture_n presentation announcement notice_n warning_n invitation apology compliment_n complaint request_n suggestion advice_n rumor gossip",
    "cuộc trò chuyện|cuộc thảo luận|cuộc cãi|cuộc tranh luận|bài nói|bài giảng|bài thuyết trình|thông báo|thông cáo|cảnh báo|lời mời|lời xin lỗi|lời khen|lời phàn nàn|lời yêu cầu|lời đề nghị|lời khuyên|tin đồn|chuyện ngồi lê")
DATA += block("Thời trang", "A2", "n",
    "style trend fashion_n outfit accessory jewelry necklace bracelet earring makeup perfume lotion cream_n lipstick mascara shampoo_n conditioner deodorant razor",
    "phong cách|xu hướng|thời trang|bộ đồ|phụ kiện|trang sức|dây chuyền|vòng tay|hoa tai|trang điểm|nước hoa|sữa dưỡng|kem|son|mascara|dầu gội đầu|dầu xả|lăn khử mùi|dao cạo")
DATA += block("Máy móc", "A2", "n",
    "machine tool engine_n motor wheel gear lever switch button_n battery_n wire cable plug socket fuse pump fan heater cooler generator",
    "máy|dụng cụ|động cơ|mô-tơ|bánh xe|bánh răng|cần gạt|công tắc|nút bấm|pin máy|dây điện|cáp|phích cắm|ổ cắm|cầu chì|bơm|quạt|máy sưởi|máy làm mát|máy phát điện")
DATA += block("Trừu tượng 1", "A2", "n",
    "freedom justice equality freedom_n liberty independence responsibility opportunity challenge success failure progress change_n development growth_n decline balance harmony conflict",
    "tự do|công lý|bình đẳng|sự tự do|quyền tự do|độc lập|trách nhiệm|cơ hội|thách thức|thành công|thất bại|tiến bộ|sự thay đổi|sự phát triển|sự tăng trưởng|suy giảm|cân bằng|hài hòa|xung đột")
DATA += block("Trừu tượng 2", "A2", "n",
    "beauty ugliness kindness cruelty honesty honesty_n loyalty bravery cowardice patience_n wisdom intelligence stupidity ignorance curiosity creativity imagination logic reason_n",
    "vẻ đẹp|sự xấu xí|lòng tốt|sự độc ác|sự thành thật|lòng thành|lòng trung thành|lòng dũng cảm|hèn nhát|sự kiên nhẫn|trí tuệ|trí thông minh|sự ngu ngốc|sự dốt nát|sự tò mò|sự sáng tạo|trí tưởng tượng|lô-gic|lý trí")
DATA += block("Thời tiết động từ", "A2", "v",
    "rain_v snow_v hail_v freeze_v thaw melt_v blow shine flood_v drought_v storm_v clear_v cloud_v drizzle pour_rain thunder_v lightning_v howl roar",
    "mưa xuống|tuyết rơi|mưa đá rơi|đóng băng|rã đông|tan|thổi|chiếu sáng|ngập lụt|hạn|bão tới|hết mây|u ám|mưa phùn|mưa như trút|sấm|chớp|hú|gầm")
DATA += block("Động từ nhà", "A2", "v",
    "tidy decorate furnish arrange rearrange recycle reuse repair_home renovate demolish construct assemble disassemble tighten loosen hang_v nail screw glue",
    "dọn gọn|trang trí|bài trí|sắp xếp|sắp lại|tái chế|dùng lại|sửa nhà|cải tạo|phá dỡ|xây dựng|lắp ráp|tháo rời|siết|nới|treo|đóng đinh|vặn vít|dán keo")
DATA += block("Tiền động từ", "A2", "v",
    "earn afford owe_v lend_v borrow_v invest save_v spend_v waste_v charge_v refund exchange withdraw deposit donate_v budget_v bargain_v trade_v export import",
    "kiếm|đủ tiền|nợ|cho vay|vay|đầu tư|tiết kiệm|chi tiêu|lãng phí|tính phí|hoàn tiền|đổi|rút|gửi tiền|quyên|lập ngân sách|mặc cả|buôn|xuất khẩu|nhập khẩu")
DATA += block("Tính từ cảm", "A2", "adj",
    "grateful thankful hopeful hopeless helpless useful_adj useless helpful helpless_adj harmless harmful painful painless comfortable uncomfortable convenient inconvenient effective ineffective",
    "biết ơn|mang ơn|hy vọng|tuyệt vọng|bất lực|hữu ích|vô dụng|hay giúp|không tự giúp được|vô hại|có hại|đau đớn|không đau|thoải mái|khó chịu|tiện|bất tiện|hiệu quả|không hiệu quả")
DATA += block("Phụ phẩm", "A2", "n",
    "tool_n instrument weapon shield armor helmet_n sword gun bullet bomb rocket missile tank_n jeep van ambulance_n firetruck tractor crane",
    "dụng cụ|nhạc cụ|vũ khí|khiên|áo giáp|mũ sắt|kiếm|súng|đạn|bom|tên lửa|tên lửa đạn|xe tăng|xe jeep|xe van|xe cứu thương|xe cứu hỏa|máy kéo|cần cẩu")
DATA += block("Trường hợp", "A2", "n",
    "case example instance sample model pattern copy_n original_n version edition issue volume chapter_n section paragraph_n line_n column row table_n chart",
    "trường hợp|ví dụ|mẫu trường hợp|mẫu|mô hình|hoa văn|bản sao|bản gốc|phiên bản|ấn bản|số báo|tập|chương sách|phần|đoạn văn|dòng|cột|hàng|bảng|biểu đồ")
DATA += block("Đo lường", "A2", "n",
    "meter kilometer centimeter millimeter inch foot_n yard mile gram kilogram ton liter milliliter gallon pint degree_n percent_n ratio scale_n unit",
    "mét|kilômét|xentimét|milimét|inch|foot|yard|dặm|gam|kilôgam|tấn|lít|mililít|gallon|pint|độ|phần trăm|tỷ lệ|thang đo|đơn vị")
DATA += block("Thời gian trạng từ", "A2", "adv",
    "yesterday_adv tomorrow_adv tonight_adv nowadays recently_adv currently_adv currently previously_adv afterwards immediately instantly eventually_adv finally_adv originally originally_adv initially subsequently formerly_adv",
    "hôm qua|ngày mai|tối nay|ngày nay|gần đây|hiện nay|lúc này|trước đó|sau đó|ngay lập tức|tức thì|cuối cùng rồi|cuối cùng|ban đầu|vốn dĩ|lúc đầu|sau đó nữa|trước kia")
DATA += block("Nơi chốn thêm", "A2", "n",
    "square_n roundabout junction crossroads alley avenue boulevard highway_n tunnel roundabout_n harbor port dock warehouse warehouse_n depot terminal_n platform_n",
    "quảng trường|vòng xuyến|ngã tư|giao lộ|hẻm|đại lộ|đại lộ lớn|xa lộ|đường hầm|bùng binh|cảng|cảng biển|bến tàu|kho|nhà kho|trạm trung chuyển|ga cuối|sân ga")
DATA += block("Tôn giáo", "A2", "n",
    "religion faith belief god goddess temple mosque church_n shrine priest monk nun prayer ritual_n festival ceremony_n funeral wedding_n blessing",
    "tôn giáo|đức tin|niềm tin|thần|nữ thần|đền|nhà thờ Hồi|nhà thờ|am|linh mục|nhà sư|ni cô|lời cầu|nghi thức|lễ hội|lễ|đám tang|đám cưới|lời ban phúc")
DATA += block("Trường trừu tượng", "A2", "n",
    "principle_n value_n standard criterion quality_n feature aspect factor element_n component detail summary outline draft_n note_n record_n document file_n archive",
    "nguyên tắc|giá trị|tiêu chuẩn|tiêu chí|chất lượng|đặc điểm|khía cạnh|yếu tố|yếu tố thành phần|bộ phận|chi tiết|bản tóm tắt|dàn ý|bản nháp|ghi chú|hồ sơ|tài liệu|tệp tin|lưu trữ")
DATA += block("Động từ học", "A2", "v",
    "skim scan skip skip_v reread rewrite retell rephrase define identify classify compare_v contrast evaluate assess judge_v rank rate mark_v grade_v",
    "đọc lướt|đọc quét|bỏ qua|nhảy cóc|đọc lại|viết lại|kể lại|diễn lại|định nghĩa|xác định|phân loại|so sánh|đối chiếu|đánh giá|thẩm định|phán xét|xếp hạng|chấm điểm|cho điểm|xếp loại")
DATA += block("Tính từ ý kiến", "A2", "adj",
    "excellent wonderful fantastic terrible awful amazing remarkable ordinary_adj decent_adj reasonable ridiculous absurd logical illogical fair_adj unfair just unjust biased",
    "xuất sắc|tuyệt vời|tuyệt|tồi tệ|kinh khủng|kinh ngạc|đáng chú ý|tầm thường|ổn|hợp lý|lố bịch|phi lý|hợp lô-gic|phi lô-gic|công bằng|bất công|công minh|bất minh|thiên vị")
DATA += block("Cơ thể động từ", "A2", "v",
    "blink wink nod shake_v shrug stretch bend twist turn_v lean rest_v yawn cough_v sneeze bleed sweat shiver tremble faint",
    "chớp mắt|nháy mắt|gật|lắc|nhún vai|vươn|cúi|xoắn|quay|nghiêng|nghỉ ngơi|ngáp|ho|hắt hơi|chảy máu|đổ mồ hôi|run|rung|ngất")
DATA += block("Ẩm thực", "A2", "n",
    "recipe ingredient spice herb flavor aroma texture cuisine appetizer starter main_course dessert_n snack_n leftover leftovers picnic barbecue buffet feast",
    "công thức|nguyên liệu|gia vị|rau thơm|hương vị|mùi thơm|kết cấu|ẩm thực|món khai vị|món mở đầu|món chính|món tráng miệng|đồ ăn vặt|thức ăn thừa|đồ thừa|dã ngoại|nướng besides|buffet|bữa tiệc")
DATA += block("Thiên văn", "A2", "n",
    "sun_n moon planet_n star_n comet asteroid meteor galaxy solar lunar eclipse orbit satellite telescope astronaut rocket_n spaceship gravity_n atmosphere",
    "mặt trời|mặt trăng|hành tinh|ngôi sao|sao chổi|tiểu hành tinh|sao băng|thiên hà|thuộc mặt trời|thuộc mặt trăng|nhật thực|quỹ đạo|vệ tinh|kính thiên văn|phi hành gia|tên lửa vũ trụ|tàu vũ trụ|trọng lực|khí quyển")
DATA += block("Nước", "A2", "n",
    "stream creek brook pond pool waterfall_n rapids dam canal lock_water well spring_n fountain waterfall_drop droplet steam_n vapor humidity moisture",
    "suối|lạch|khe|ao|hồ bơi|thác|ghềnh|đập|kênh|âu thuyền|giếng|mạch nước|đài phun|giọt thác|giọt|hơi nước|hơi|độ ẩm|độ ẩm ướt")
DATA += block("Đất", "A2", "n",
    "soil dirt mud clay_n gravel pebble boulder slope ridge peak_n summit plateau plain_n meadow pasture lawn garden_n orchard vineyard",
    "đất trồng|đất bẩn|bùn|đất sét|sỏi|viên sỏi|tảng đá|dốc|sống núi|đỉnh|nóc núi|cao nguyên|đồng bằng|đồng cỏ|bãi chăn|bãi cỏ|vườn|vườn cây ăn quả|vườn nho")
DATA += block("Gia vị", "A2", "n",
    "pepper_n chili ginger cinnamon vanilla mint basil parsley rosemary thyme oregano nutmeg clove mustard ketchup mayonnaise soy_sauce fish_sauce sesame",
    "hạt tiêu|ớt|gừng|quế|vani|bạc hà|húng quế|mùi tây|hương thảo|kinh giới|kinh giới ngọt|nhục đậu khấu|đinh hương|mù tạt|tương cà|sốt mayonnaise|nước tương|nước mắm|mè")
DATA += block("Đồ ngọt", "A2", "n",
    "candy sweet_n chocolate_n cake_n pie tart cookie_n biscuit muffin doughnut pudding jelly marshmallow caramel toffee lollipop gum pastry croissant",
    "kẹo|đồ ngọt|sô cô la|bánh kem|bánh pie|bánh tart|bánh quy|bánh bích quy|bánh muffin|bánh doughnut|pudding|thạch|kẹo marshmallow|caramel|kẹo bơ cứng|kẹo mút|kẹo cao su|bánh pastry|bánh sừng bò")
DATA += block("Trường hợp 2", "A2", "n",
    "situation condition circumstance context background setting scene stage_n platform_n opportunity_n chance luck fortune accident_n coincidence emergency crisis disaster miracle",
    "tình huống|điều kiện|hoàn cảnh|ngữ cảnh|bối cảnh|khung cảnh|cảnh|sân khấu|nền tảng|cơ hội|cơ may|may mắn|vận|tai nạn|trùng hợp|tình huống khẩn|khủng hoảng|thảm họa|điều kỳ diệu")
DATA += block("Tính từ thời", "A2", "adj",
    "early_adj late_adj punctual overdue upcoming recent former_adj latter_adj annual monthly weekly daily hourly sudden_adj constant frequent_adj occasional rare_time",
    "sớm|muộn|đúng giờ|quá hạn|sắp tới|gần đây|trước kia|sau đó|hàng năm|hàng tháng|hàng tuần|hàng ngày|từng giờ|đột ngột|liên tục|thường xuyên|thỉnh thoảng|hiếm khi")
DATA += block("Động từ chuyển", "A2", "v",
    "transfer shift switch_v swap replace_v convert transform translate_v interpret_v adapt adjust attach detach combine separate mix_v match_v fit suit",
    "chuyển|dịch|chuyển mạch|đổi|thay|chuyển đổi|biến đổi|dịch thuật|phiên dịch|thích nghi|điều chỉnh|gắn|tháo|kết hợp|tách|trộn|khớp|vừa|phù hợp")
DATA += block("Giao tiếp động từ 2", "A2", "v",
    "greet welcome_v introduce_v invite_v host_v entertain amuse delight please_v satisfy disappoint_v offend insult praise criticize congratulate thank_v apologize_v forgive_v",
    "chào|chào đón|giới thiệu|mời|làm chủ nhà|giải trí|làm vui|làm vui thích|làm hài lòng|làm thỏa mãn|làm thất vọng|làm phật lòng|lăng mạ|khen|chỉ trích|chúc mừng|cảm ơn|xin lỗi|tha thứ")
DATA += block("Máy tính", "A2", "n",
    "laptop tablet desktop browser link icon menu_n window_n tab button_n cursor server cloud_n database backup virus_n firewall encryption username login",
    "máy tính xách tay|máy tính bảng|máy bàn|trình duyệt|liên kết|biểu tượng|trình đơn|cửa sổ|thẻ|nút|con trỏ|máy chủ|đám mây|cơ sở dữ liệu|sao lưu|vi-rút máy|tường lửa|mã hóa|tên người dùng|đăng nhập")
DATA += block("Trường hợp 3", "A2", "n",
    "goal aim target objective plan_n strategy tactic method_n technique process procedure step stage phase cycle loop sequence order_n pattern_n",
    "mục tiêu|ý định|đích|mục tiêu cụ thể|kế hoạch|chiến lược|chiến thuật|phương pháp|kỹ thuật|quá trình|thủ tục|bước|giai đoạn|pha|chu kỳ|vòng lặp|dãy|thứ tự|mẫu")
DATA += block("Tính từ kích thước", "A2", "adj",
    "tiny_adj small_adj medium large huge_adj giant massive compact_adj spacious roomy cramped tight loose_adj baggy slim skinny overweight underweight fit_adj",
    "tí hon|nhỏ|trung bình|lớn|khổng lồ|khổng|đồ sộ|gọn nhẹ|rộng rãi|rộng|chật|chật chội|lỏng|rộng thùng|thon|gầy|thừa cân|thiếu cân|vạm vỡ")
DATA += block("Động từ tồn", "A2", "v",
    "exist appear disappear emerge arise occur take_place last endure survive remain_v stay_v live_v dwell inhabit occupy possess own lack",
    "tồn tại|xuất hiện|biến mất|lộ ra|nảy sinh|xảy ra|diễn ra|kéo dài|bền bỉ|sống sót|còn lại|ở lại|sống|cư trú|sinh sống|chiếm|sở hữu|có|thiếu")
DATA += block("Gia đình động từ", "A2", "v",
    "marry divorce adopt raise_v bring_up look_after care_for support_v depend_v inherit bequeath name_v nickname hug_v kiss_v scold punish_v spoil",
    "kết hôn|ly hôn|nhận nuôi|nuôi|nuôi nấng|trông nom|chăm sóc|hỗ trợ|phụ thuộc|thừa kế|để lại|đặt tên|gọi biệt danh|ôm|hôn|mắng|trừng phạt|nuông chiều")
DATA += block("Trường hợp 4", "A2", "n",
    "benefit advantage disadvantage merit drawback risk_n danger threat hazard safety security protection defense attack damage_n loss_n injury wound_n bruise_n",
    "lợi ích|thuận lợi|bất lợi|ưu điểm|nhược điểm|rủi ro|nguy hiểm|mối đe dọa|mối hại|an toàn|an ninh|sự bảo vệ|quốc phòng|tấn công|thiệt hại|tổn thất|chấn thương|vết thương|vết bầm")
DATA += block("Tính từ màu thêm", "A2", "adj",
    "scarlet crimson navy turquoise beige cream_adj ivory maroon olive beige_adj golden silvery bronze coppery pastel neon fluorescent transparent opaque",
    "đỏ tươi|đỏ thẫm|xanh navy|xanh ngọc|be|kem|ngà|nâu đỏ|oliu|màu be|vàng ánh|bạc ánh|đồng|ánh đồng|pastel|neon|huỳnh quang|trong suốt|mờ đục")
DATA += block("Âm thanh", "A2", "n",
    "noise silence echo whisper_n shout_n scream cry_n laugh_n song_n melody tune rhythm_n beat tempo_n pitch volume_n accent_n dialect slang",
    "tiếng ồn|sự im lặng|tiếng vang|lời thì thầm|tiếng la|tiếng hét|tiếng khóc|tiếng cười|bài ca|giai điệu|điệu|nhịp|nhịp đập|nhịp độ|cao độ|âm lượng|giọng|phương ngữ|tiếng lóng")
DATA += block("Động từ cảm giác", "A2", "v",
    "see_v look_v watch_v glance stare_v peek_v notice_v observe_v hear_v listen_v overhear smell_v sniff taste_v lick touch_v feel_v sense",
    "nhìn thấy|nhìn|xem|liếc|nhìn chằm chằm|liếc trộm|để ý|quan sát|nghe|lắng nghe|nghe lỏm|ngửi|hít|nếm|liếm|chạm|cảm nhận|cảm giác")
DATA += block("Nội thất thêm", "A2", "n",
    "armchair stool bench dresser cabinet bookcase coffee_table dining_table nightstand mattress quilt duvet bedspread cushion mat doormat wallpaper tile_n",
    "ghế bành|ghế đẩu|ghế dài|tủ ngăn|tủ|kệ sách|bàn trà|bàn ăn|tủ đầu giường|nệm|chăn trần|chăn lông vũ|khăn trải giường|gối tựa|tấm lót|thảm chùi chân|giấy dán tường|gạch ốp")
DATA += block("Trường hợp 5", "A2", "n",
    "habit routine hobby interest passion pastime leisure recreation entertainment amusement fun_n joke riddle puzzle game_n toy hobby_n collection",
    "thói quen|nề nếp|sở thích|mối quan tâm|đam mê|trò tiêu khiển|thời gian rảnh|giải trí ngoài|giải trí|sự vui|niềm vui|câu đùa|câu đố|trò đố|trò chơi|đồ chơi|môn vui|bộ sưu tập")
DATA += block("Tính từ đạo đức", "A2", "adj",
    "moral_adj ethical unethical honest_adj dishonest loyal_adj disloyal humble arrogant modest proud_adj greedy generous_adj selfish_adj selfless kind_adj cruel merciful",
    "đạo đức|đúng đạo đức|phi đạo đức|thành thật|gian|trung thành|bất trung|khiêm tốn|kiêu ngạo|khiêm nhường|kiêu|tham|hào phóng|ích kỷ|vị tha|tử tế|độc ác|nhân từ")
DATA += block("Động từ nhóm", "A2", "v",
    "gather_v collect_v assemble_v meet_v unite divide_v split scatter spread expand shrink shrink_v reduce_v increase_v raise_v lower lift drop",
    "tập hợp|sưu tầm|tụ họp|gặp gỡ|đoàn kết|chia tách|tách|tung|lan|mở rộng|co lại|teo|giảm bớt|gia tăng|nâng|hạ|nhấc|thả")
DATA += block("Thiên nhiên tính từ", "A2", "adj",
    "natural artificial organic inorganic wild tame domestic extinct endangered fertile barren lush sparse dense thick_adj thin_adj rocky sandy muddy",
    "tự nhiên|nhân tạo|hữu cơ|vô cơ|hoang dã|thuần|nuôi|tuyệt chủng|nguy cấp|màu mỡ|cằn cỗi|um tùm|thưa|dày đặc|dày|mỏng manh|nhiều đá|nhiều cát|nhiều bùn")
DATA += block("Công việc thêm", "A2", "n",
    "career profession occupation shift_n overtime bonus pension insurance contract_n resume interview_n intern apprentice trainee supervisor director executive assistant clerk",
    "sự nghiệp|nghề|nghề nghiệp|ca làm|tăng ca|thưởng|lương hưu|bảo hiểm|hợp đồng|sơ yếu lý lịch|phỏng vấn xin việc|thực tập sinh|người học việc|người mới đào tạo|giám sát|giám đốc|lãnh đạo|trợ lý|nhân viên văn phòng")
DATA += block("Tính từ lượng", "A2", "adj",
    "many much few little several some any each every all_adj no_adj both_adj either neither extra_more additional sufficient insufficient plenty scarce",
    "nhiều (đếm)|nhiều (không đếm)|ít (đếm)|ít (không đếm)|vài|một số|bất kỳ|mỗi|mọi|tất cả|không có|cả hai|một trong hai|không cái nào|thêm nữa|bổ sung|đủ|không đủ|dồi dào|khan hiếm")
DATA += block("Động từ thời", "A2", "v",
    "begin_v commence finish_v complete postpone delay_v hurry rush wait_v linger remain_time last_v expire renew extend shorten prolong interrupt resume",
    "bắt đầu|khởi sự|kết thúc|hoàn thành|hoãn|trì hoãn|vội|hối hả|chờ|nán lại|còn mãi|kéo dài|hết hạn|gia hạn|kéo thêm|rút ngắn|kéo dài thêm|cắt ngang|tiếp tục lại")
DATA += block("Nơi học", "A2", "n",
    "kindergarten nursery primary secondary academy institute faculty department dorm hostel_n canteen lab_n studio workshop studio_n auditorium gymnasium stadium_n arena",
    "mẫu giáo|nhà trẻ|tiểu học|trung học|học viện|viện|khoa|bộ môn|ký túc xá|nhà trọ sinh viên|căng tin trường|phòng thí nghiệm|xưởng|xưởng thực hành|phòng thu|hội trường|nhà thể thao|sân vận động|đấu trường")
DATA += block("Tính từ trí", "A2", "adj",
    "aware unaware conscious unconscious alert drowsy awake asleep awake_adj alert_adj focused distracted confused certain uncertain sure unsure convinced",
    "nhận biết|không hay biết|tỉnh táo|bất tỉnh|cảnh giác|buồn ngủ|thức|ngủ|tỉnh|tỉnh táo hơn|tập trung|xao lãng|bối rối|chắc chắn|không chắc|chắc|không chắc chắn|tin chắc")
DATA += block("Động từ pháp", "A2", "v",
    "sue arrest charge_v sentence_v convict acquit appeal_v ban forbid permit license_v regulate enforce obey violate break_law commit_v steal_v rob",
    "kiện|bắt|buộc tội|tuyên án|kết tội|tha bổng|kháng cáo|cấm|cấm đoán|cho phép|cấp phép|điều tiết|thi hành|tuân theo|vi phạm|phá luật|phạm|lấy trộm|cướp")
DATA += block("Biển", "A2", "n",
    "coast coastline bay gulf strait peninsula cape island_n islet reef_n atoll lagoon tide_n current_water wave_n surf foam seaweed shell",
    "bờ biển|đường bờ|vịnh|vịnh lớn|eo biển|bán đảo|mũi đất|đảo|đảo nhỏ|rạn|đảo san hô|đầm phá|thủy triều|dòng nước|sóng biển|sóng lướt|bọt|rong biển|vỏ sò")
DATA += block("Không khí", "A2", "n",
    "air_n oxygen nitrogen carbon smoke fume dust pollen scent odor smell_n breeze_n draft_n ventilation air_conditioning heater_n fan_n filter",
    "không khí|ôxy|nitơ|cacbon|khói|khí thải|bụi|phấn hoa|hương|mùi|mùi hương|làn gió nhẹ|luồng gió|thông gió|điều hòa|máy sưởi|quạt máy|bộ lọc")
DATA += block("Tính từ xã hội", "A2", "adj",
    "social antisocial civil civic public_adj communal collective individual personal_adj professional amateur skilled unskilled experienced inexperienced qualified unqualified certified",
    "xã hội|phản xã hội|dân sự|công dân|công|cộng đồng|tập thể|cá nhân|riêng tư|chuyên nghiệp|nghiệp dư|có kỹ năng|không kỹ năng|già kinh nghiệm|chưa có kinh nghiệm|đủ điều kiện|chưa đủ điều kiện|được chứng nhận")
DATA += block("Động từ xây", "A2", "v",
    "build_v construct_v erect demolish_v destroy_v ruin restore rebuild renovate_v decorate_v paint_v plaster carve sculpt mold shape_v form_v found establish",
    "xây|xây dựng|dựng|phá dỡ|phá hủy|làm đổ nát|phục hồi|xây lại|cải tạo|trang trí|sơn|trát|chạm|tạc|đúc khuôn|tạo hình|hình thành|thành lập|thiết lập")
DATA += block("Trường hợp 6", "A2", "n",
    "source origin root_n basis foundation base_n core heart_n center_n focus_n peak_n bottom_n surface_n layer coating cover_n lid_n cap_n",
    "nguồn|nguồn gốc|gốc rễ|cơ sở|nền tảng|đế|lõi|trái tim|trung tâm|tiêu điểm|đỉnh điểm|đáy|bề mặt ngoài|lớp|lớp phủ|nắp đậy|nắp|nắp đậy nhỏ")
DATA += block("Tính từ đánh giá 2", "A2", "adj",
    "accurate inaccurate precise vague clear_adj unclear detailed brief concise lengthy relevant irrelevant valid invalid reliable_adj unreliable consistent inconsistent",
    "chính xác|không chính xác|tinh xác|mơ hồ|rõ|không rõ|chi tiết|ngắn|ngắn gọn|dài dòng|liên quan|không liên quan|hợp lệ|không hợp lệ|đáng tin|không đáng tin|nhất quán|không nhất quán")
DATA += block("Động từ đi", "A2", "v",
    "wander_v stroll hike march parade crawl sneak dash sprint jog race_v chase pursue escape flee approach depart return_v commute",
    "lang thang|đi dạo|đi bộ đường dài|diễu hành|diễu hành lễ|bò|lẻn|lao|chạy nước rút|chạy bộ nhẹ|đua|đuổi|truy|thoát|chạy trốn|tiến lại|khởi hành|trở về|đi làm")
DATA += block("Gia đình thêm 3", "A2", "n",
    "stepfather stepmother stepson stepdaughter half_brother half_sister brother_in_law sister_in_law father_in_law mother_in_law nephew niece grandchild grandson granddaughter ancestor_n",
    "bố dượng|mẹ kế|con riêng trai|con riêng gái|anh em cùng cha khác mẹ|chị em cùng cha khác mẹ|anh rể|chị dâu|bố vợ|mẹ vợ|cháu trai|cháu gái|cháu nội ngoại|cháu trai|cháu gái|tổ tiên")
DATA += block("Tính từ sức khỏe", "A2", "adj",
    "fit_adj unfit healthy_adj unhealthy ill unwell nauseous dizzy breathless exhausted energetic energetic_adj weak_adj strong_adj sore swollen bruised allergic addicted",
    "khỏe fit|không khỏe|lành mạnh|không lành mạnh|ốm|khó ở|buồn nôn|chóng mặt|hụt hơi|kiệt sức|tràn năng lượng|dồi dào sức|yếu ớt|mạnh mẽ|đau nhức|sưng|bầm|dị ứng|nghiện")
DATA += block("Động từ cảm 3", "A2", "v",
    "long_for yearn crave desire_v envy_v pity_v sympathize empathize care_v worry_v fear_v dread panic_v relax enjoy_v relish savor cherish",
    "khao khát|ao ước|thèm|mong muốn|ghen tị|thương hại|cảm thông|đồng cảm|quan tâm|lo|sợ|khiếp|hoảng|thư giãn|thưởng thức|sướng mê|thưởng thức chậm|trân quý")
DATA += block("Công nghệ thêm", "A2", "n",
    "robot drone satellite_n sensor chip processor memory_n storage disk drive_n modem router antenna signal frequency bandwidth pixel resolution algorithm",
    "rô-bốt|máy bay không người lái|vệ tinh|cảm biến|chip|bộ xử lý|bộ nhớ|lưu trữ|đĩa|ổ đĩa|modem|bộ định tuyến|ăng-ten|tín hiệu|tần số|băng thông|điểm ảnh|độ phân giải|thuật toán")
DATA += block("Tính từ thời tiết 2", "A2", "adj",
    "chilly frosty snowy_adj rainy_adj drizzly misty foggy_adj muggy stuffy airy breezy gusty calm_weather stormy_adj turbulent still_adj overcast cloudless starry",
    "se lạnh|có sương giá|có tuyết|có mưa|mưa phùn|mù sương|sương mù|oi bức|ngột ngạt|thoáng|có gió nhẹ|gió giật|lặng gió|có bão|dữ dội|yên ắng|u ám|không mây|đầy sao")
DATA += block("Động từ ánh", "A2", "v",
    "glow sparkle glitter shine_v reflect_v absorb_v fade_v dim_v brighten darken flash_v flicker twinkle illuminate light_v shade_v color_v dye_v bleach",
    "phát sáng|lấp lánh|long lanh|chiếu|phản chiếu|hấp thụ|phai|làm tối nhẹ|làm sáng|làm tối|loé|nhấp nháy|lấp lánh sao|chiếu sáng|thắp|che bóng|tô màu|nhuộm|tẩy")
DATA += block("Nơi làm", "A2", "n",
    "workplace cubicle boardroom lobby reception corridor hallway staircase elevator_n escalator restroom cafeteria_n pantry lounge balcony_n terrace rooftop courtyard",
    "nơi làm việc|ô làm việc|phòng họp hội đồng|sảnh|quầy lễ tân|hành lang|hành lang dài|cầu thang bộ|thang máy|thang cuốn|nhà vệ sinh|căng tin|chỗ để đồ ăn|phòng nghỉ|ban công|sân thượng nhỏ|nóc nhà|sân trong")
DATA += block("Tính từ so sánh", "A2", "adj",
    "better worse best worst greater lesser superior inferior senior junior elder younger older newer newer_adj older_adj latest earliest",
    "tốt hơn|xấu hơn|tốt nhất|xấu nhất|lớn hơn|nhỏ hơn|cao hơn|thấp hơn|cấp cao|cấp thấp|lớn tuổi hơn|trẻ hơn|già hơn|mới hơn|mới hơn nữa|cũ hơn|mới nhất|sớm nhất")
DATA += block("Động từ kết", "A2", "v",
    "link_v join_v combine_v merge unite_v associate relate connect_v attach_v bind tie_v fasten buckle zip unzip button_v unbutton wrap_v",
    "liên kết|tham gia|kết hợp|sáp nhập|đoàn tụ|liên tưởng|liên quan|kết nối|đính|buộc|cột|cài|cài khóa|kéo khóa|mở khóa kéo|cài cúc|cởi cúc|gói lại")
DATA += block("Trường hợp 7", "A2", "n",
    "choice option alternative preference priority need_n want_n demand_n supply_n shortage surplus lack_n excess plenty_n enough_n shortage_n abundance scarcity famine",
    "sự chọn|lựa chọn|phương án khác|sở thích chọn|ưu tiên|nhu cầu|mong muốn|nhu cầu thị trường|nguồn cung|thiếu hụt|thặng dư|sự thiếu|dư thừa|sự dồi dào|đủ dùng|sự khan|sự phong phú|sự khan hiếm|nạn đói")
DATA += block("Tính từ hướng", "A2", "adj",
    "northern southern eastern western inner outer upper lower central nearby_adj distant remote close_adj far_adj adjacent neighboring opposite_adj parallel vertical horizontal",
    "phía bắc|phía nam|phía đông|phía tây|bên trong|bên ngoài|phía trên|phía dưới|trung tâm|gần|xa|xa xôi|gần kề|xa cách|kề|láng giềng|đối diện|song song|thẳng đứng|ngang")
DATA += block("Động từ cảm 4", "A2", "v",
    "tolerate endure_v withstand resist oppose support_v back_v endorse advocate campaign_v lobby protest_v petition boycott strike_v negotiate_v settle compromise",
    "chịu đựng|bền chí|chống chịu|kháng|phản đối|ủng hộ|đứng sau|tán thành|bênh vực|vận động|vận động hành lang|biểu tình|ký đơn|tẩy chay|đình công|thương lượng|dàn xếp|thỏa hiệp")
DATA += block("Đồ chơi", "A2", "n",
    "doll puppet teddy kite balloon marble puzzle_n boardgame card_n dice yo_yo robot_n drone_n skateboard scooter bicycle tricycle wagon swing slide",
    "búp bê|rối|gấu bông|diều|bóng bay|bi ve|trò xếp hình|trò chơi bàn|lá bài|xúc xắc|yo-yo|rô-bốt đồ chơi|máy bay đồ chơi|ván trượt|xe scooter|xe đạp|xe ba bánh|xe kéo|xích đu|cầu trượt")
DATA += block("Tính từ vật liệu", "A2", "adj",
    "wooden metallic plastic_adj glass_adj paper_adj leather_adj rubber_adj woolen cotton_adj silk_adj golden_adj silver_adj concrete_adj brick_adj stone_adj sandy_adj icy_adj muddy_adj dusty rusty",
    "bằng gỗ|kim loại|nhựa|thủy tinh|giấy|da|cao su|len|bông|lụa|vàng|bạc|bê tông|gạch|đá|cát|băng|bùn|bụi|gỉ")
DATA += block("Động từ miệng", "A2", "v",
    "chew bite swallow sip gulp nibble gnaw lick_v suck spit cough_up burp hiccup snore whistle hum murmur mumble stutter",
    "nhai|cắn|nuốt|nhấp|tu|gặm nhẹ|gặm|liếm|hút|nhổ|ho ra|ợ|nấc|ngáy|huýt sáo|nghe nga|lầm bầm|lầm nhầm|nói lắp")
DATA += block("Nơi công", "A2", "n",
    "plaza fountain_n monument statue_n fountain park_n playground_n cemetery graveyard landfill dump recycling_bin bench_n fountain_square kiosk stall booth pavilion",
    "quảng trường nhỏ|đài phun nước|đài tưởng niệm|tượng|vòi phun|công viên|sân chơi|nghĩa trang|bãi mộ|bãi rác chôn|bãi đổ|thùng tái chế|ghế đá|quảng trường có đài|quầy|sạp|gian hàng|nhà vòm")
DATA += block("Tính từ cảm 2", "A2", "adj",
    "moved touched inspired motivated determined hesitant reluctant willing unwilling eager keen enthusiastic apathetic indifferent passionate devoted attached detached",
    "xúc động|cảm động|cảm hứng|có động lực|quyết tâm|do dự|miễn cưỡng|sẵn lòng|không sẵn lòng|háo hức|hăm hở|nhiệt tình|thờ ơ|dửng dưng|mê say|tận tụy|gắn bó|dửng dưng tách")
DATA += block("Động từ giấy", "A2", "v",
    "write_v rewrite_v sign_v stamp_v seal_v fold_v unfold_v tear rip cut_v trim clip_v staple glue_v tape_v photocopy scan_v fax_v file_v",
    "viết|viết lại|ký tên|đóng dấu|niêm phong|gấp giấy|mở giấy|xé|xé toạc|cắt|cắt tỉa|kẹp|ghim|dán hồ|dán băng|photocopy|quét|fax|lưu hồ sơ")
DATA += block("Trường hợp 8", "A2", "n",
    "task duty_n chore assignment mission errand favor_n service_n favor job_n role_n function purpose_n aim_n intention motive excuse_n apology_n reason_n",
    "nhiệm vụ|bổn phận|việc vặt|bài giao|sứ mệnh|việc chạy|ơn|dịch vụ|việc giúp|công việc|vai|chức năng|mục đích|mục tiêu|ý định|động cơ|lời thoái thác|lời xin lỗi|lý do")
DATA += block("Tính từ vị", "A2", "adj",
    "sweet sour bitter salty spicy hot_taste mild_taste rich_taste bland tasty delicious_adj appetizing disgusting rotten stale fresh_adj ripe raw_adj cooked_adj",
    "ngọt|chua|đắng|mặn|cay|nóng vị|nhạt vị|béo ngậy|nhạt|ngon|ngon lành|kích thích vị|kinh tởm|thối|ỉu|tươi|chín cây|sống|đã nấu")
DATA += block("Động từ nhóm 2", "A2", "v",
    "include_v contain consist involve entail require_v need_v lack_v miss_v omit skip_v add_v insert delete_v erase remove_v withdraw_v extract",
    "bao gồm|chứa|gồm|liên lụy|kéo theo|đòi hỏi|cần|thiếu|nhớ|bỏ sót|bỏ qua|thêm|chèn|xóa|tẩy|gỡ|rút ra|chiết")
DATA += block("Nơi thiên", "A2", "n",
    "range_n chain_n slope_n hillside foothill highland lowland basin delta estuary fjord archipelago islet_n atoll_n lagoon_n oasis dune_n",
    "dãy|chuỗi|sườn|sườn đồi|chân đồi|cao nguyên|vùng thấp|lưu vực|châu thổ|cửa sông|fjord|quần đảo|đảo nhỏ|đảo vòng|đầm phá|ốc đảo|cồn cát")
DATA += block("Tính từ âm", "A2", "adj",
    "loud_adj quiet_adj silent_adj noisy_adj mute deaf audible inaudible melodic tuneless harmonic dissonant rhythmic arrhythmic fast_adj slow_adj live_adj recorded",
    "to|nhỏ|im|ồn|câm|điếc|nghe được|không nghe được|du dương|lạc giọng|hài hòa|lạc điệu|có nhịp|lệch nhịp|nhanh|chậm|trực tiếp|đã ghi")
DATA += block("Động từ nhìn 2", "A2", "v",
    "inspect examine investigate explore_v survey scan_v browse skim_v study_v research_v analyze_v review_v check_v verify confirm_v prove_v disprove",
    "kiểm tra kỹ|xem xét|điều tra|thám hiểm|khảo sát|quét|duyệt|đọc lướt|nghiên cứu|tìm hiểu|phân tích|xem lại|kiểm|xác minh|xác nhận|chứng minh|bác bỏ")
DATA += block("Gia đình thêm 4", "A2", "n",
    "household family_n kin clan tribe community_n neighborhood suburb downtown outskirts countryside hometown birthplace nationality citizenship passport_n identity",
    "hộ gia đình|gia đình|họ hàng|dòng họ|bộ lạc|cộng đồng|khu phố|ngoại ô|trung tâm thành|vùng ven|nông thôn|quê|nơi sinh|quốc tịch|quyền công dân|hộ chiếu|danh tính")
DATA += block("Tính từ học", "A2", "adj",
    "academic scholarly educational instructive informative confusing confusing_adj clear_adj difficult easy_adj advanced elementary intermediate beginner expert professional_adj amateur_adj",
    "học thuật|uyên bác|giáo dục|mang tính dạy|nhiều thông tin|gây rối|làm rối|rõ ràng|khó|dễ|nâng cao|cơ sở|trung cấp|người mới|chuyên gia|chuyên nghiệp|nghiệp dư")
DATA += block("Động từ ăn", "A2", "v",
    "eat_v dine feast_v snack_v nibble_v devour swallow_v digest starve fast_v diet_v overeat taste_v season_v spice_v marinate pickle smoke_v cure_v",
    "ăn|dùng bữa|ăn tiệc|ăn vặt|gặm|háu ăn|nuốt|tiêu hóa|đói lả|nhịn ăn|ăn kiêng|ăn quá|nếm thử|nêm|cho gia vị|ướp|muối chua|xông khói|chữa thịt")
DATA += block("Trường hợp 9", "A2", "n",
    "limit boundary border_n edge_n margin fringe perimeter circumference radius diameter axis angle_n degree_n fraction decimal integer average_n median",
    "giới hạn|ranh giới|biên|mép|lề|vùng rìa|chu vi|vòng tròn chu vi|bán kính|đường kính|trục|góc|độ|phân số|thập phân|số nguyên|trung bình|trung vị")
DATA += block("Tính từ sức", "A2", "adj",
    "powerful powerless mighty fragile delicate sturdy robust durable lasting temporary_adj brief_adj lengthy_adj endless finite infinite limited unlimited restricted unrestricted",
    "mạnh mẽ|bất lực|hùng mạnh|mong manh|tinh tế|chắc|vững|bền|lâu bền|tạm|ngắn|dài|vô tận|hữu hạn|vô hạn|bị giới hạn|không giới hạn|bị hạn chế|không hạn chế")
DATA += block("Động từ tiền 2", "A2", "v",
    "purchase acquire obtain gain win_v lose_v waste_money save_money deposit_v withdraw_v transfer_v wire_v invoice bill_v overcharge undercharge tip_v bribe",
    "mua|thu được|có được|giành|thắng|mất|phí tiền|để dành|gửi vào|rút ra|chuyển khoản|chuyển điện|xuất hóa đơn|tính hóa đơn|tính quá|tính thiếu|boa|hối lộ")
DATA += block("Nơi nghỉ", "A2", "n",
    "inn motel guesthouse lodge cabin cottage villa palace castle fortress tower dungeon attic_n cellar basement_n bunker shelter refuge sanctuary",
    "quán trọ|nhà nghỉ đường|nhà khách|lều nghỉ|nhà gỗ|nhà tranh|biệt thự|cung điện|lâu đài|pháo đài|tháp|ngục|gác mái|hầm rượu|tầng hầm|boongke|chỗ trú|nơi ẩn náu|nơi thánh")
DATA += block("Tính từ ánh", "A2", "adj",
    "bright_adj dim_adj dark_adj shady shady_adj glowing sparkling shiny_adj glossy matte transparent_adj translucent opaque_adj colorful_adj colorless pale_adj vivid dull_adj",
    "sáng|mờ|tối|có bóng|âm u|phát sáng|lấp lánh|bóng loáng|bóng|mờ lì|trong suốt|bán trong|đục|sặc sỡ|không màu|nhợt|rực rỡ|đục mờ")
DATA += block("Động từ nước", "A2", "v",
    "flow drip leak splash spray sprinkle soak drown float sink_v dive swim_v paddle row_v sail_v drift evaporate condense freeze_water",
    "chảy|nhỏ giọt|rò|bắn tóe|xịt|tưới nhẹ|thấm|đuối|nổi|chìm|lặn|bơi|chèo|chèo thuyền|đi thuyền|trôi|bốc hơi|ngưng tụ|đóng băng nước")
DATA += block("Trường hợp 10", "A2", "n",
    "symbol sign_n signal mark_n label_n tag badge emblem logo icon_n flag banner_n poster_n signboard billboard map_n chart_n diagram graph",
    "biểu tượng|dấu hiệu|tín hiệu|dấu|nhãn|thẻ|huy hiệu|biểu trưng|logo|biểu tượng nhỏ|cờ|băng rôn|áp phích|biển hiệu|biển quảng cáo|bản đồ|biểu đồ|sơ đồ|đồ thị")
DATA += block("Tính từ số", "A2", "adj",
    "single double triple multiple sole_adj only_adj unique common_adj shared joint mutual separate_adj individual_adj collective_adj total_adj partial entire whole_adj complete_adj",
    "đơn|kép|gấp ba|nhiều lần|duy nhất|chỉ một|độc nhất|chung|dùng chung|chung nhau|qua lại|tách|cá nhân|tập thể|tổng|một phần|toàn bộ|cả|đầy đủ")
DATA += block("Động từ lửa", "A2", "v",
    "ignite light_fire burn_v blaze flame_v smoke_v smolder extinguish put_out spark_v explode erupt burst collapse crash_v smash shatter crack",
    "nhóm lửa|thắp lửa|đốt|cháy rực|bốc lửa|bốc khói|âm ỉ|dập tắt|tắt lửa|bắn tia lửa|nổ|phun trào|vỡ tung|sụp|va|đập nát|vỡ tan|nứt")
DATA += block("Nơi y tế", "A2", "n",
    "ward ICU pharmacy laboratory operating_room waiting_room reception_n stretcher wheelchair crutch cast_n splint thermometer stethoscope syringe scalpel stretcher_n ambulance_n",
    "khoa|hồi sức|nhà thuốc|phòng xét nghiệm|phòng mổ|phòng chờ|quầy tiếp nhận|cáng|xe lăn|nạng|bột bó|nẹp|nhiệt kế|ống nghe|ống tiêm|dao mổ|cáng cứu thương|xe cấp cứu")
DATA += block("Tính từ vận", "A2", "adj",
    "lucky_adj unlucky_adj fortunate unfortunate accidental deliberate intentional unintentional random planned scheduled unscheduled expected unexpected predictable unpredictable inevitable avoidable",
    "may mắn|rủi ro|hên|đen|tình cờ|cố ý|có chủ đích|không cố ý|ngẫu nhiên|đã lên kế hoạch|theo lịch|không theo lịch|được chờ|bất ngờ|dự đoán được|khó đoán|không tránh khỏi|tránh được")
DATA += block("Động từ nhóm 3", "A2", "v",
    "select choose pick elect appoint nominate vote_v reject discard keep_v retain maintain preserve conserve store_v stockpile hoard waste_v consume",
    "chọn lọc|chọn|lấy|bầu|bổ nhiệm|đề cử|bỏ phiếu|loại|bỏ đi|giữ|giữ lại|duy trì|bảo tồn|bảo vệ tài nguyên|cất|tích trữ|tích trữ quá|lãng phí|tiêu thụ")
DATA += block("Trường hợp 11", "A2", "n",
    "tool_kit kit pack_n bundle load_n cargo freight shipment delivery package_n parcel envelope_n stamp postage address_n sender receiver recipient",
    "bộ dụng cụ|bộ|gói|bó|tải|hàng hóa|hàng vận chuyển|lô hàng|giao hàng|gói hàng|bưu kiện|phong bì|tem|cước|địa chỉ|người gửi|người nhận|người nhận hàng")
DATA += block("Tính từ tuổi", "A2", "adj",
    "newborn infant toddler teenage adult_adj elderly aged mature_adj immature_adj youthful ancient_adj prehistoric modern_adj contemporary vintage antique outdated current_adj",
    "mới sinh|trẻ sơ sinh|trẻ chập chững|tuổi teen|trưởng thành|cao tuổi|già|chín chắn|non nớt|trẻ trung|cổ xưa|tiền sử|hiện đại|đương đại|cổ điển|cổ vật|lỗi thời|hiện hành")
DATA += block("Động từ xã", "A2", "v",
    "cooperate collaborate compete rival challenge_v defeat beat_v win_v lose_v tie_v draw_v score_v award_v present_v honor_v respect_v admire_v look_up_to",
    "hợp tác|cộng tác|cạnh tranh|kình địch|thách thức|đánh bại|thắng đậm|thắng|thua|hòa|hòa trận|ghi điểm|trao|tặng|tôn vinh|tôn trọng|ngưỡng mộ|noi gương")
DATA += block("Nơi nông", "A2", "n",
    "barn stable henhouse greenhouse orchard_n vineyard_n pasture_n meadow_n field_n crop harvest_n tractor_n plow harrow irrigation fertilizer pesticide manure silo",
    "kho thóc|chuồng ngựa|chuồng gà|nhà kính|vườn cây|vườn nho|bãi chăn|đồng cỏ|ruộng|mùa vụ|vụ gặt|máy kéo|cày|bừa|tưới tiêu|phân bón|thuốc trừ sâu|phân chuồng|silo")
DATA += block("Tính từ kết", "A2", "adj",
    "successful unsuccessful effective_adj efficient inefficient productive unproductive profitable unprofitable worthwhile worthless valuable invaluable priceless cheap_adj costly pricey",
    "thành công|thất bại|có hiệu quả|hiệu suất cao|kém hiệu suất|năng suất|không năng suất|có lãi|không lãi|đáng công|vô giá trị|có giá trị|vô giá|không mua nổi|rẻ|tốn kém|đắt đỏ")
DATA += block("Động từ nghĩ 2", "A2", "v",
    "ponder reflect meditate daydream fantasize visualize predict forecast anticipate foresee overlook underestimate overestimate misjudge misunderstand misread mishear misinterpret",
    "suy ngẫm|suy nghĩ lại|thiền|mơ màng|tưởng tượng hão|hình dung|dự đoán|dự báo|lường trước|nhìn trước|bỏ sót|đánh giá thấp|đánh giá cao|xét sai|hiểu nhầm|đọc sai|nghe nhầm|hiểu lệch")
DATA += block("Trường hợp 12", "A2", "n",
    "habit_n addiction addiction_n tendency trend_n fashion_n custom_n tradition_n ritual_n routine_n practice_n convention protocol etiquette manners politeness courtesy respect_n",
    "thói|nghiện|sự nghiện|khuynh hướng|xu hướng|mốt|tục lệ|truyền thống|nghi thức|nề nếp|thói quen làm|quy ước|nghi thức ngoại giao|phép lịch sự|cách cư xử|sự lịch sự|sự nhã nhặn|sự tôn trọng")
DATA += block("Tính từ pháp", "A2", "adj",
    "lawful unlawful legal_adj illegal_adj legitimate illegitimate authorized unauthorized licensed unlicensed official_adj unofficial_adj formal_adj informal_adj binding nonbinding valid_adj void",
    "hợp luật|trái luật|hợp pháp|bất hợp pháp|chính đáng|không chính đáng|được phép|không được phép|có giấy phép|không giấy phép|chính thức|không chính thức|trang trọng|thân mật|ràng buộc|không ràng buộc|có hiệu lực|vô hiệu")
DATA += block("Động từ nhà 2", "A2", "v",
    "mop wipe dust_v vacuum_v scrub rinse soak_v wring hang_dry iron_v fold_v unfold_v store_v stash hide_v conceal reveal_v display exhibit",
    "lau sàn|lau|phủi bụi|hút bụi|cọ|xả|ngâm|vắt|phơi|ủi|gấp|mở gấp|cất|cất giấu|giấu|che giấu|bộc lộ|trưng bày|triển lãm")
DATA += block("Nơi thể thao", "A2", "n",
    "court_n pitch field_n rink pool_n track lane_n goal_n net hoop basket_n bat racket club_n stick puck helmet_n pads gloves_n",
    "sân tennis|sân bóng|sân|sân băng|hồ bơi|đường chạy|làn|khung thành|lưới|vành rổ|rổ|gậy|vợt|gậy golf|gậy|khúc côn cầu|mũ|đệm bảo vệ|găng")
DATA += block("Tính từ cảm 3", "A2", "adj",
    "contented discontented fulfilled unfulfilled satisfied unsatisfied pleased displeased delighted horrified terrified thrilled bored_adj fascinated intrigued puzzled baffled",
    "mãn nguyện|bất mãn|trọn vẹn|chưa trọn|thỏa mãn|không thỏa|hài lòng|bất mãn nhẹ|vui sướng|kinh hoàng|khiếp sợ|phấn khích|chán|mê mẩn|tò mò thích|bối rối|rối trí")
DATA += block("Động từ nhóm 4", "A2", "v",
    "summarize outline_v draft_v sketch illustrate demonstrate exemplify highlight_v emphasize stress_v underline_v italicize bold_v caption label_v title_v name_v",
    "tóm tắt|phác dàn|nháp|phác thảo|minh họa|minh chứng|lấy ví dụ|làm nổi|nhấn mạnh|nhấn|gạch chân|in nghiêng|in đậm|chú thích|gắn nhãn|đặt tựa|đặt tên")
DATA += block("Trường hợp 13", "A2", "n",
    "copy_n duplicate replica fake_n forgery original_n authentic_n draft_n manuscript typescript printout screenshot snapshot portrait landscape still_n clip footage",
    "bản sao|bản trùng|bản mô phỏng|hàng giả|đồ giả mạo|bản gốc|đồ thật|bản nháp|bản thảo|bản đánh máy|bản in|ảnh chụp màn hình|ảnh chụp nhanh|chân dung|phong cảnh|ảnh tĩnh|đoạn clip|cảnh quay")
DATA += block("Tính từ thời 2", "A2", "adj",
    "timely untimely overdue_adj pending ongoing continuous discontinuous interrupted uninterrupted simultaneous consecutive successive alternate rotating cyclic periodic seasonal",
    "đúng lúc|không đúng lúc|quá hạn|đang chờ|đang diễn ra|liên tục|gián đoạn|bị cắt|không bị cắt|đồng thời|liên tiếp|kế tiếp|luân phiên|xoay vòng|tuần hoàn|định kỳ|theo mùa")
DATA += block("Động từ cảm 5", "A2", "v",
    "console soothe calm_v reassure encourage_v inspire_v motivate_v urge prompt_v provoke trigger spark_v stir awaken arouse stimulate dull_v numb",
    "an ủi|xoa dịu|làm dịu|trấn an|động viên|truyền cảm hứng|tạo động lực|thúc|gợi|khiêu khích|kích hoạt|châm ngòi|khuấy|đánh thức|gợi dậy|kích thích|làm cùn|làm tê")
DATA += block("Nơi mua", "A2", "n",
    "boutique kiosk_n stall_n stand_n booth_n counter_n checkout cashier till register_n aisle_n shelf_n rack hanger_n mannequin fitting_room warehouse_n stockroom",
    "cửa hàng nhỏ|quầy kiosk|sạp|gian|gian hàng|quầy tính tiền|thu ngân|ngăn tiền|máy tính tiền|lối kệ|kệ|giá treo|móc|ma-nơ-canh|phòng thử đồ|kho hàng|kho chứa")
DATA += block("Tính từ kết 2", "A2", "adj",
    "complete_adj incomplete_adj finished unfinished ready_adj unready prepared unprepared organized disorganized systematic chaotic orderly messy neat tidy untidy cluttered",
    "hoàn chỉnh|chưa hoàn chỉnh|xong|chưa xong|sẵn|chưa sẵn|đã chuẩn bị|chưa chuẩn bị|gọn gàng tổ chức|lộn xộn tổ chức|có hệ thống|hỗn loạn|ngăn nắp|bừa|gọn|ngăn nắp sạch|bừa bộn|ngổn ngang")
DATA += block("Động từ học 2", "A2", "v",
    "cram drill_v practice_v rehearse perform_v recap recap_v paraphrase quote_v cite_v reference_v footnote annotate highlight_text bookmark bookmark_v tag_v",
    "học nhồi|luyện đi luyện lại|luyện tập|diễn tập|biểu diễn|tóm lại|nhắc lại|diễn giải|trích dẫn|dẫn nguồn|tham chiếu|chú thích chân|chú thích|tô|đánh dấu trang|gắn dấu|gắn thẻ")
DATA += block("Trường hợp 14", "A2", "n",
    "fee_n fare_n toll fine_n penalty compensation refund_n discount_n rebate coupon voucher ticket_n pass_n membership subscription donation grant scholarship",
    "phí|giá vé|phí cầu đường|tiền phạt|hình phạt tiền|bồi thường|tiền hoàn|giảm giá|hoàn thuế|phiếu giảm|voucher|vé|thẻ thông hành|hội viên|đăng ký thuê bao|khoản quyên|trợ cấp|học bổng")
DATA += block("Tính từ xã 2", "A2", "adj",
    "polite_adj impolite rude_adj courteous discourteous respectful disrespectful friendly_adj unfriendly hospitable inhospitable welcoming unwelcoming inclusive exclusive open_minded narrow_minded",
    "lịch sự|bất lịch sự|thô|nhã nhặn|thiếu nhã|tôn trọng|thiếu tôn trọng|thân thiện|không thân thiện|hiếu khách|không hiếu khách|chào đón|lạnh nhạt|bao dung|loại trừ|cởi mở|hẹp hòi")
DATA += block("Động từ nhóm 5", "A2", "v",
    "allocate assign distribute share_v divide_v ration hoard_v stock_v restock refill replenish empty_out drain fill_up overflow spill leak_v drip_v",
    "phân bổ|giao|phân phát|chia sẻ|chia|định mức|tích trữ|dự trữ|nhập lại|rót đầy|bổ sung|đổ hết|tháo|đổ đầy|tràn|làm đổ|rò rỉ|nhỏ giọt")
DATA += block("Nơi nghệ", "A2", "n",
    "gallery studio_n stage_n auditorium_n orchestra balcony_n stall_n box_n curtain_n spotlight props costume makeup_n rehearsal premiere encore applause",
    "phòng trưng bày|xưởng nghệ thuật|sân khấu|khán phòng|dàn nhạc|ban công khán|ghế dưới|lô|rèm sân khấu|đèn sân khấu|đạo cụ|trang phục|hóa trang|buổi tập|buổi ra mắt|bis|tràng vỗ tay")
DATA += block("Tính từ vật", "A2", "adj",
    "hollow solid_adj dense_adj sparse_adj heavy_adj light_adj weighty weightless buoyant submerged floating sinking magnetic electric electronic mechanical automatic manual",
    "rỗng|đặc|dày đặc|thưa|nặng|nhẹ|nặng ký|không trọng lượng|nổi|ngập|trôi nổi|chìm|từ tính|điện|điện tử|cơ khí|tự động|thủ công")
DATA += block("Động từ cảm 6", "A2", "v",
    "resent forgive_v pardon excuse_v blame_v credit_v thank_v appreciate_v undervalue overvalue cherish_v treasure_v neglect abandon_v desert_v dump_v discard_v",
    "oán|tha|tha thứ|tha lỗi|đổ lỗi|ghi công|cảm ơn|trân trọng|đánh giá thấp|đánh giá quá|quý|trân quý|bỏ bê|bỏ rơi|bỏ mặc|hủy bỏ|vứt")
DATA += block("Trường hợp 15", "A2", "n",
    "network web_n chain_n series sequence_n set_n collection_n batch lot pile heap stack bundle_n pack_n packet_n cluster flock herd swarm",
    "mạng lưới|mạng|chuỗi|loạt|dãy|bộ|bộ sưu tập|lô|đám|đống|đống lớn|chồng|bó|gói|gói nhỏ|chùm|đàn chim|đàn thú|đàn côn trùng")
DATA += block("Tính từ đạo 2", "A2", "adj",
    "virtuous wicked evil good_adj bad_adj righteous corrupt corrupt_adj honest_adj sincere insincere genuine fake_adj authentic_adj true_adj false_adj real_adj imaginary",
    "đạo hạnh|độc ác|xấu xa|tốt|xấu|chính trực|tha hóa|tham nhũng|thật thà|chân thành|giả tạo|thật|giả|chính gốc|thật sự|giả dối|thực|tưởng tượng")
DATA += block("Động từ đi 2", "A2", "v",
    "board_v alight disembark embark land_v take_off taxi_v cruise_v navigate steer pilot_v paddle_v row_v drift_v float_v sink_v dive_v surface_v",
    "lên tàu|xuống tàu|rời tàu|lên tàu thủy|hạ cánh|cất cánh|lăn bánh|du ngoạn|định hướng|lái|lái máy bay|chèo|chèo thuyền|trôi dạt|nổi|chìm|lặn|nổi lên")
DATA += block("Nơi thông", "A2", "n",
    "pavement sidewalk curb gutter drain_n manhole lamppost hydrant mailbox phonebooth kiosk_n newsstand billboard_n graffiti mural sculpture_n fountain_n clock_n",
    "vỉa hè|vỉa hè (Mỹ)|bờ đá|rãnh|cống|hố ga|cột đèn|trụ cứu hỏa|hòm thư|bốt điện thoại|quầy|sạp báo|biển quảng cáo|hình vẽ tường|bức tường vẽ|tác phẩm điêu khắc|đài phun|đồng hồ phố")
DATA += block("Tính từ cảm 4", "A2", "adj",
    "jealous_adj envious proud_adj ashamed embarrassed humiliated insulted flattered complimented ignored rejected accepted_adj included_adj excluded_adj welcome_adj unwelcome",
    "ghen|ghen tị|kiêu hãnh|xấu hổ|ngượng|bị làm nhục|bị xúc phạm|được nịnh|được khen|bị bỏ qua|bị từ chối|được nhận|được gồm|bị loại|được chào đón|không được chào")
DATA += block("Động từ nhóm 6", "A2", "v",
    "publish print_v reprint issue_v release_v launch_v announce_v declare proclaim broadcast_v telecast stream_v podcast_v post_v upload_v download_v share_v",
    "xuất bản|in|in lại|phát hành số|phát hành|ra mắt|công bố|tuyên bố|tuyên xưng|phát sóng|truyền hình|phát trực tuyến|làm podcast|đăng|tải lên|tải xuống|chia sẻ")
DATA += block("Trường hợp 16", "A2", "n",
    "theme topic subject_n issue_n matter_n affair concern worry_n problem_n question_n puzzle_n mystery secret_n riddle_n clue hint tip_n advice_n",
    "chủ đề|đề tài|môn|vấn đề|chuyện|công việc|mối bận tâm|nỗi lo|vấn nạn|câu hỏi|đố|bí ẩn|bí mật|câu đố|manh mối|gợi ý|mẹo|lời khuyên")
DATA += block("Tính từ lượng 2", "A2", "adj",
    "abundant plentiful scarce_adj rare_adj unique_adj common_adj widespread limited_adj unlimited_adj infinite_adj finite_adj endless_adj countless numerous few_adj several_adj",
    "dồi dào|phong phú|khan|hiếm|độc nhất|phổ biến|lan rộng|hạn chế|không hạn chế|vô hạn|hữu hạn|không dứt|không đếm xuể|nhiều|ít|vài")
DATA += block("Động từ nghĩ 3", "A2", "v",
    "conclude deduce infer_v imply_v suggest_v hint_v indicate mean_v signify denote symbolize represent portray depict illustrate_v characterize define_v",
    "kết luận|suy ra|suy luận|hàm ý|gợi ý|ám chỉ|chỉ ra|có nghĩa|biểu thị|biểu trưng|tượng trưng|đại diện|khắc họa|miêu tả|minh họa|đặc trưng|định nghĩa")
DATA += block("Nơi thể 2", "A2", "n",
    "locker_n changing_room shower_n sauna spa jacuzzi treadmill weights bench_n mat_n rope net_n hoop_n finish_line starting_block podium trophy",
    "tủ đồ|phòng thay|vòi sen|xông hơi|spa|bồn sục|máy chạy bộ|tạ|ghế tập|thảm tập|dây|lưới|vành|vạch đích|bệ xuất phát|bục|cúp")
DATA += block("Tính từ thời 3", "A2", "adj",
    "ancient_adj medieval modern_adj futuristic prehistoric_adj historic historical contemporary_adj vintage_adj retro antique_adj outdated_adj obsolete current_adj up_to_date outdated_time",
    "cổ|trung cổ|hiện đại|tương lai|tiền sử|lịch sử|có tính lịch sử|đương thời|cổ điển|hoài cổ|cổ vật|lỗi mốt|lỗi thời hẳn|hiện hành|cập nhật|lỗi thời")
DATA += block("Động từ cảm 7", "A2", "v",
    "flatter insult_v mock tease bully harass threaten intimidate blackmail bribe_v corrupt_v cheat deceive fool_v trick_v betray trust_v distrust",
    "nịnh|lăng mạ|chế giễu|trêu|bắt nạt|quấy rối|đe dọa|hăm dọa|tống tiền|hối lộ|làm hỏng|gian lận|lừa|lừa gạt|đánh lừa|phản bội|tin|nghi")
DATA += block("Trường hợp 17", "A2", "n",
    "standard_n norm criterion_n benchmark yardstick measure_n metric indicator gauge scale_n rank_n rating grade_n score_n mark_n point_n percentage ratio_n",
    "tiêu chuẩn|chuẩn mực|tiêu chí|mốc chuẩn|thước đo|đo lường|chỉ số|dấu hiệu đo|đồng hồ đo|thang|hạng|điểm đánh giá|xếp loại|điểm số|dấu điểm|điểm|tỷ lệ phần trăm|tỷ lệ")
DATA += block("Tính từ hướng 2", "A2", "adj",
    "inward outward upward downward forward backward sideways clockwise counterclockwise clockwise_adj leftward rightward northward southward eastward westward homeward",
    "hướng trong|hướng ngoài|hướng lên|hướng xuống|về phía trước|về phía sau|sang bên|thuận kim đồng hồ|ngược kim đồng hồ|thuận chiều|sang trái|sang phải|về bắc|về nam|về đông|về tây|về nhà")
DATA += block("Động từ nhóm 7", "A2", "v",
    "weigh_v measure_v count_v tally estimate_v approximate_v round_v average_v total_v add_up subtract_v multiply_v divide_v equal_v exceed surpass match_v",
    "cân|đo|đếm|tính tổng|ước lượng|xấp xỉ|làm tròn|lấy trung bình|cộng tổng|cộng lại|trừ|nhân|chia|bằng|vượt|vượt qua|khớp")
DATA += block("Nơi tôn", "A2", "n",
    "altar_n pulpit pew chapel cathedral basilica pagoda stupa monastery abbey convent shrine_n relic offering incense candle_n hymn sermon",
    "bàn thờ|bục giảng|ghế nhà thờ|nhà nguyện|nhà thờ lớn|vương cung thánh đường|chùa|tháp xá lợi|tu viện|tu viện lớn|nữ tu viện|đền thờ|xá lợi|lễ vật|hương|nến|thánh ca|bài giảng")
DATA += block("Tính từ cảm 5", "A2", "adj",
    "serene tranquil restless restless_adj agitated frantic frantic_adj hysterical composed composed_adj poised tense relaxed tense_adj uptight laid_back easygoing",
    "an nhiên|thanh thản|bồn chồn|không yên|kích động|cuống cuồng|hoảng loạn|cuồng loạn|bình tâm|điềm đạm|ung dung|căng|thư thái|căng thẳng|khó chịu căng|thoải mái|dễ tính")
DATA += block("Động từ giấy 2", "A2", "v",
    "bind_v unbind staple_v unstaple clip_v unclip punch_v holepunch laminate encapsulate archive_v catalog_v index_v sort_v classify_v categorize_v alphabetize",
    "đóng gáy|tháo gáy|ghim|tháo ghim|kẹp|tháo kẹp|đục|đục lỗ|cán màng|bọc|lưu trữ|mục lục|lập chỉ mục|sắp|phân loại|chia loại|xếp abc")
DATA += block("Trường hợp 18", "A2", "n",
    "cycle_n circuit loop_n spiral helix coil_n spring_n hinge joint_n socket_n plug_n outlet adapter converter transformer generator_n battery_n cell_n",
    "chu kỳ|mạch|vòng|xoắn ốc|xoắn kép|cuộn|lò xo|bản lề|khớp|ổ|phích|ổ điện|bộ chuyển|bộ đổi|máy biến áp|máy phát|pin|pin nhỏ")
DATA += block("Tính từ học 2", "A2", "adj",
    "literate illiterate bilingual multilingual fluent rusty_adj native_adj foreign_adj official_adj unofficial_adj spoken written oral aural visual verbal nonverbal numeric",
    "biết chữ|mù chữ|song ngữ|đa ngữ|lưu loát|mai một|bản ngữ|nước ngoài|chính thức|không chính thức|nói|viết|miệng|nghe|thị giác|bằng lời|không lời|số")
DATA += block("Động từ cảm 8", "A2", "v",
    "rejoice lament bewail bemoan celebrate_v commemorate honor_v salute_v toast_v cheer_v boo clap applaud whistle_v chant sing_v hum_v",
    "hân hoan|than|than khóc|than van|kỷ niệm vui|tưởng niệm|tôn vinh|chào|nâng ly|cổ vũ|huýt la|vỗ tay|tán thưởng|huýt sáo|đồng thanh|hát|nghe nga")
DATA += block("Nơi công 2", "A2", "n",
    "library_n archive_n museum_n gallery_n aquarium planetarium observatory zoo_n botanical_garden greenhouse_n conservatory nursery_n orchard_n vineyard_n farm_n ranch",
    "thư viện|lưu trữ|bảo tàng|phòng tranh|thủy cung|nhà chiếu sao|đài thiên văn|sở thú|vườn thực vật|nhà kính|nhà trồng cây|vườn ươm|vườn cây|vườn nho|nông trại|trang trại")
DATA += block("Tính từ kết 3", "A2", "adj",
    "viable unviable feasible infeasible practical impractical realistic_adj unrealistic workable unworkable doable undoable achievable unachievable attainable unattainable reachable unreachable",
    "khả thi|không khả thi|làm được|không làm được|thực tế|phi thực tế|hiện thực|phi hiện thực|vận hành được|không vận hành được|làm nổi|không làm nổi|đạt được|không đạt được|với tới được|không với tới|đến được|không đến được")
DATA += block("Động từ nhóm 8", "A2", "v",
    "filter_v strain_v sift sieve_v sort_out weed_out pick_out single_out isolate quarantine_v seclude confine imprison jail_v detain release_v free_v",
    "lọc|lọc qua|sàng|rây|sắp ra|loại bỏ|chọn ra|tách riêng|cô lập|cách ly|tách biệt|giam|bỏ tù|bỏ khám|giam giữ|thả|giải phóng")
DATA += block("Trường hợp 19", "A2", "n",
    "fragment piece_n chip_n shard scrap remnant leftover_n residue traces clue_n evidence_n proof_n witness testimony statement confession admission denial",
    "mảnh vỡ|mảnh|mảnh vụn|mảnh thủy tinh|mẩu|phần còn|đồ thừa|cặn|dấu vết|manh mối|bằng chứng|chứng cứ|nhân chứng|lời chứng|tuyên bố|lời thú|thừa nhận|phủ nhận")
DATA += block("Tính từ cảm 6", "A2", "adj",
    "nostalgic homesick lonely_adj lonesome isolated secluded abandoned deserted crowded_adj packed empty_adj vacant occupied reserved booked_adj available unavailable",
    "hoài niệm|nhớ nhà|cô đơn|côi cút|bị cô lập|hẻo lánh|bị bỏ|hoang vắng|đông|chật cứng|trống|trống trải|đang dùng|được giữ|đã đặt|còn trống|không còn")
DATA += block("Động từ nghĩ 4", "A2", "v",
    "brainstorm ideate conceptualize theorize hypothesize speculate conjecture guess_v estimate_v calculate_v compute tally_v recap_v recapitulate recap_again outline_v",
    "động não|tạo ý|khái niệm hóa|xây lý thuyết|đặt giả thuyết|suy đoán|phỏng đoán|đoán|ước tính|tính|tính máy|cộng điểm|tóm lược|thuật lại|phác dàn ý")
DATA += block("Nơi học 2", "A2", "n",
    "blackboard_n whiteboard smartboard projector screen_n pointer chalk_n marker eraser_n pointer_n podium_n lectern desk_n bench_n stool_n locker_n cubby",
    "bảng đen|bảng trắng|bảng thông minh|máy chiếu|màn chiếu|que chỉ|phấn|bút lông|khăn lau bảng|bút chỉ|bục|bục đọc|bàn|ghế dài|ghế đẩu|tủ cá nhân|ô đồ")
DATA += block("Tính từ vị 2", "A2", "adj",
    "savory umami tangy zesty zingy creamy crunchy chewy juicy succulent tender_adj tough_adj crispy soggy greasy oily buttery smoky",
    "mặn mà|umami|cay chua|đậm vị|sảng khoái vị|béo mịn|giòn tan|dẻo|mọng nước|mọng|mềm|dai|giòn|nhão|ngấy dầu|nhiều dầu|vị bơ|vị hun khói")
DATA += block("Động từ ánh 2", "A2", "v",
    "project_v screen_v display_v show_v hide_v conceal_v mask_v camouflage_v disguise_v unveil uncover_v expose_v leak_v disclose divulge publicize",
    "chiếu|trình chiếu|hiển thị|cho xem|giấu|che|che mặt nạ|ngụy trang|cải trang|công bố màn|lột mở|phơi bày|làm rò|công khai|tiết lộ|tuyên truyền")
DATA += block("Trường hợp 20", "A2", "n",
    "catalog catalogue inventory inventory_n stock_n supply_n store_n reserve_n reservoir reservoir_n pool_n fund endowment endowment_n grant_n stipend allowance",
    "mục lục|danh mục|kiểm kê|bảng tồn|tồn kho|nguồn cung|cửa hàng kho|dự trữ|hồ chứa|bể chứa|quỹ chung|quỹ|quỹ hiến tặng|khoản hiến|trợ cấp|trợ cấp tháng|trợ cấp tiêu")
DATA += block("Tính từ nhóm", "A2", "adj",
    "united divided allied rival_adj opposing conflicting complementary contradictory consistent_adj incompatible compatible matching matching_adj mismatched paired unpaired even_adj odd",
    "đoàn kết|chia rẽ|đồng minh|đối địch|đối lập|xung đột|bổ sung|mâu thuẫn|nhất quán|không tương thích|tương thích|khớp|đôi khớp|lệch|theo cặp|lẻ|chẵn|lẻ số")
DATA += block("Động từ cảm 9", "A2", "v",
    "grieve_v mourn_v lament_v condole console_v comfort_v soothe_v heal_v recover_v relapse relapse_v worsen improve_v deteriorate strengthen weaken",
    "đau buồn|để tang|than thở|chia buồn|an ủi|an ủi vỗ về|xoa dịu|chữa lành|hồi phục|tái phát|tái phát bệnh|xấu đi|cải thiện|suy sụp|củng cố|suy yếu")
DATA += block("Nơi nước", "A2", "n",
    "reservoir_n aqueduct pipeline pipeline_n tap_n hydrant_n fountain_n well_n spring_n cistern tank_n barrel bucket pail jug flask canteen_n",
    "hồ chứa nước|cống dẫn nước|đường ống|ống dẫn|vòi nước|trụ nước|đài phun|giếng|mạch|bể chứa nhà|bồn|thùng|xô|xô nhỏ|bình|bình giữ nhiệt|bi đông")
DATA += block("Tính từ học 3", "A2", "adj",
    "compulsory optional elective required_adj mandatory voluntary_adj extra_adj additional_adj supplementary complementary_adj remedial advanced_adj introductory preliminary final_adj oral_adj written_adj",
    "bắt buộc|tùy chọn|tự chọn|đòi hỏi|bắt buộc hẳn|tự nguyện|thêm|bổ sung|phụ|bổ trợ|bổ túc|nâng cao|nhập môn|sơ bộ|cuối kỳ|miệng|viết")
DATA += block("Động từ nhóm 9", "A2", "v",
    "accelerate decelerate brake_v halt_v pause_v resume_v restart reboot reboot_v reset reset_v initialize configure customize personalize default_v restore_v",
    "tăng tốc|giảm tốc|phanh|dừng|tạm dừng|tiếp tục|khởi động lại|khởi động máy|khởi động lại máy|đặt lại|reset|khởi tạo|cấu hình|tùy chỉnh|cá nhân hóa|mặc định|khôi phục")
DATA += block("Trường hợp 21", "A2", "n",
    "gadget device_n appliance utensil implement apparatus instrument_n widget gizmo contraption invention innovation prototype model_n dummy mockup sample_n specimen",
    "đồ chơi công nghệ|thiết bị|đồ gia dụng|dụng cụ ăn|dụng cụ|bộ máy|nhạc cụ khoa học|tiện ích nhỏ|đồ lạ|máy kỳ cục|phát minh|đổi mới|nguyên mẫu|mô hình|mẫu giả|mô hình thử|mẫu|mẫu vật")
DATA += block("Tính từ cảm 7", "A2", "adj",
    "compassionate empathetic sympathetic unsympathetic heartless cold_adj warm_adj affectionate distant_adj close_adj intimate formal_adj casual_adj warmhearted coldhearted tender_adj harsh",
    "nhân ái|đồng cảm|thông cảm|không thông cảm|vô tâm|lạnh|ấm áp|âu yếm|xa cách|gần gũi|thân mật|trang trọng|thoải mái|tốt bụng|lạnh lùng|dịu dàng|nghiệt ngã")
DATA += block("Động từ nghĩ 5", "A2", "v",
    "memorize_v remember_v forget_v recall_v recollect remind_v recognize_v identify_v distinguish differentiate contrast_v compare_v analogize equate liken",
    "học thuộc|nhớ|quên|gợi nhớ|hồi tưởng|nhắc nhở|nhận ra|nhận diện|phân biệt|khác biệt hóa|đối chiếu|so sánh|ví von|coi bằng|ví như")
DATA += block("Nơi giao", "A2", "n",
    "intersection roundabout_n flyover underpass overpass bypass detour shortcut shortcut_n lane_n shoulder_n median_n barrier bollard cone_n signpost milestone",
    "giao lộ|vòng xuyến|cầu vượt|hầm chui|cầu vượt đường|đường tránh|đường vòng|đường tắt|lối tắt|làn đường|lề đường|dải phân cách|rào chắn|cọc chắn|nón giao thông|cột biển|cột mốc")
DATA += block("Tính từ kết 4", "A2", "adj",
    "decisive indecisive resolute irresolute firm_adj flexible_adj rigid rigid_adj strict lenient lax tight_adj loose_adj slack taut slack_adj",
    "quyết đoán|do dự|kiên quyết|không kiên quyết|vững|linh hoạt|cứng nhắc|cứng|nghiêm|khoan dung|lơi lỏng|chặt|lỏng|chùng|căng|chùng lỏng")
DATA += block("Động từ cảm 10", "A2", "v",
    "startle surprise_v astonish astound stun stupefy bewilder confuse_v perplex puzzle_v baffle_v mystify enlighten inform_v notify alert_v warn_v",
    "làm giật mình|làm ngạc nhiên|làm sửng sốt|làm kinh ngạc|làm choáng|làm sững|làm rối|làm bối rối|làm khó hiểu|làm đố|làm bí|làm huyền bí|khai sáng|thông tin|thông báo|cảnh báo|cảnh cáo")
DATA += block("Trường hợp 22", "A2", "n",
    "interval gap_n space_n room_n vacancy opening_n slot_n window_n opportunity_n break_n intermission recess pause_n halt_n stoppage standstill deadlock",
    "khoảng|khe|khoảng trống|chỗ|chỗ trống|khe hở|khe giờ|cửa sổ thời gian|cơ hội|giờ nghỉ|giờ giải lao|giờ ra chơi|khoảng dừng|điểm dừng|ngừng trệ|đứng im|bế tắc")
DATA += block("Tính từ học 4", "A2", "adj",
    "theoretical practical_adj abstract_adj concrete_adj hypothetical speculative empirical anecdotal statistical qualitative quantitative experimental experimental_adj observational observational_adj",
    "lý thuyết|thực hành|trừu tượng|cụ thể|giả định|suy đoán|thực nghiệm|giai thoại|thống kê|định tính|định lượng|thí nghiệm|mang tính thí nghiệm|quan sát|mang tính quan sát")
DATA += block("Động từ nhóm 10", "A2", "v",
    "amplify magnify enlarge expand_v extend_v stretch_v widen broaden lengthen shorten_v compress condense_v concentrate_v dilute weaken_v strengthen_v",
    "khuếch đại|phóng to|làm lớn|mở rộng|kéo dài|căng|nới rộng|mở mang|kéo dài thêm|rút ngắn|nén|cô đặc|cô đặc lại|pha loãng|làm yếu|làm mạnh")
DATA += block("Nơi nghỉ 2", "A2", "n",
    "campsite campsite_n caravan trailer_n motorhome hammock sleeping_bag air_mattress pillow_n blanket_n tent_n tarpaulin groundsheet peg guy_rope lantern",
    "bãi cắm trại|khu cắm|xe nhà kéo|rơ-moóc|nhà di động|võng|túi ngủ|nệm hơi|gối|chăn|lều|bạt|tấm lót đất|cọc lều|dây neo|đèn lồng")
DATA += block("Tính từ cảm 8", "A2", "adj",
    "elated ecstatic euphoric jubilant gleeful melancholy gloomy somber morose despondent dejected downcast upbeat chipper cheerful cheerful_adj",
    "hân hoan tột|ngây ngất|sảng khoái|hớn hở|vui vẻ|u sầu|ảm đạm|u tối|buồn rầu|chán nản|sầu não|rầu rĩ|phấn chấn|tinh anh|vui tươi|phấn khởi")
DATA += block("Động từ giấy 3", "A2", "v",
    "collate paginate number_v bullet_v indent outdent justify_v align_v center_v left_align right_align wrap_text unwrap_text hyphenate spellcheck proofread_v",
    "tập hợp trang|đánh số trang|đánh số|gạch đầu dòng|thụt lề|nhô lề|căn đều|căn dòng|căn giữa|căn trái|căn phải|xuống dòng chữ|bỏ xuống dòng|gạch nối|kiểm chính tả|đọc duyệt")
DATA += block("Trường hợp 23", "A2", "n",
    "appendix annex addendum footnote_n endnote bibliography citation reference_n source_n glossary index_n contents preface introduction conclusion abstract_n synopsis",
    "phụ lục|phụ bản|phần thêm|chú thích chân|chú thích cuối|thư mục|trích dẫn|tài liệu tham|nguồn|bảng thuật ngữ|mục lục cuối|mục lục|lời nói đầu|phần mở|phần kết|tóm tắt khoa học|bản lược")
DATA += block("Tính từ nhóm 2", "A2", "adj",
    "homogeneous heterogeneous uniform_adj varied diverse mixed_adj pure_adj impure concentrated_adj dilute_adj dense_adj rarefied compact_adj compressed_adj expanded_adj",
    "đồng nhất|dị nhất|đồng đều|đa dạng|phong phú|hỗn hợp|tinh khiết|tạp|cô đặc|pha loãng|đặc|loãng loãng|gọn|nén|giãn")
DATA += block("Động từ cảm 11", "A2", "v",
    "captivate enthrall mesmerize hypnotize entrance_v charm_v enchant bewitch allure tempt lure entice seduce attract_v repel disgust_v",
    "cuốn hút|mê hoặc|thôi miên nhẹ|thôi miên|làm mê|làm duyên|làm say|bỏ bùa|quyến rũ|cám dỗ|nhử|dụ|quyến|thu hút|xua|làm ghê")
DATA += block("Nơi pháp", "A2", "n",
    "courthouse courtroom bench_n dock_n jury juror witness_n defendant plaintiff prosecutor bailiff gavel chambers verdict_n sentence_n appeal_n",
    "tòa án nhà|phòng xử|ghế thẩm phán|vị trí bị cáo|bồi thẩm đoàn|bồi thẩm|nhân chứng|bị cáo|nguyên đơn|công tố|thừa phát lại|búa gỗ|phòng nghị án|phán quyết|bản án|kháng cáo")
DATA += block("Tính từ học 5", "A2", "adj",
    "pass_adj fail_adj outstanding mediocre average_adj below_average above_average satisfactory unsatisfactory excellent_adj poor_adj weak_adj strong_adj solid_adj shaky",
    "đạt|trượt|xuất sắc|tầm thường|trung bình|dưới trung bình|trên trung bình|đạt yêu cầu|không đạt|tuyệt|kém|yếu|mạnh|vững|mong manh")
DATA += block("Động từ nhóm 11", "A2", "v",
    "authorize authorize_v empower entitle enable disable allow_v disallow permit_v prohibit restrict_v constrain limit_v cap_v quota_v ration_v",
    "ủy quyền|cho phép chính thức|trao quyền|cho quyền|làm cho được|vô hiệu|cho phép|không cho|cấp phép|cấm|hạn chế|ràng buộc|giới hạn|đặt trần|định ngạch|định suất")
DATA += block("Trường hợp 24", "A2", "n",
    "framework structure_n skeleton_n scaffold scaffolding outline_n blueprint scheme scheme_n layout layout_n design_n plan_n draft_plan mockup_n prototype_n",
    "khung|cấu trúc|khung xương|giàn giáo nhỏ|giàn giáo|dàn ý|bản vẽ|phác đồ|đồ án|bố cục|cách bố trí|thiết kế|kế hoạch|bản nháp kế|mô hình thử|nguyên mẫu")
DATA += block("Tính từ cảm 9", "A2", "adj",
    "wistful pensive thoughtful thoughtless considerate inconsiderate mindful mindless attentive inattentive alert_adj drowsy_adj vigilant careless_adj heedless",
    "thoáng buồn|trầm tư|chu đáo suy nghĩ|thiếu suy nghĩ|tế nhị|thiếu tế nhị|để tâm|vô tâm|chú ý|lơ đãng|tỉnh táo|buồn ngủ|cảnh giác|bất cẩn|không để ý")
DATA += block("Động từ nghĩ 6", "A2", "v",
    "generalize specify particularize itemize enumerate list_v tabulate chart_v graph_v plot_v map_v trace_v track_v monitor_v audit_v inspect_v",
    "khái quát|cụ thể hóa|làm rõ chi tiết|kê mục|liệt kê|lập danh sách|lập bảng|vẽ biểu|vẽ đồ thị|vẽ điểm|vẽ bản đồ|lần|theo dõi|giám sát|kiểm toán|thanh tra")
DATA += block("Nơi công 3", "A2", "n",
    "arcade mall_n atrium concourse mezzanine foyer vestibule cloakroom restroom_n washroom lavatory powder_room changing_room_n locker_room sauna_n steam_room",
    "khu trò chơi|trung tâm thương mại|sảnh giếng trời|sảnh lớn|gác lửng|sảnh chờ|tiền sảnh|phòng gửi đồ|nhà vệ sinh|phòng rửa|toalét|phòng trang điểm|phòng thay đồ|phòng tủ đồ|phòng xông hơi|phòng hơi nước")
DATA += block("Tính từ kết 5", "A2", "adj",
    "reversible irreversible repairable irreparable replaceable irreplaceable renewable nonrenewable recyclable nonrecyclable biodegradable nonbiodegradable disposable reusable reusable_adj",
    "đảo được|không đảo được|sửa được|hỏng không sửa|thay được|không thay được|tái tạo được|không tái tạo|tái chế được|không tái chế|phân hủy sinh học|không phân hủy|dùng một lần|dùng lại được|tái sử dụng")
DATA += block("Động từ cảm 12", "A2", "v",
    "validate invalidate authenticate verify_v corroborate substantiate refute rebut contradict counter_v oppose_v support_v back_up second_v endorse_v",
    "xác thực|làm vô hiệu|chứng thực|xác minh|củng cố|làm vững|bác|bác lại|mâu thuẫn|phản|phản đối|ủng hộ|làm chỗ dựa|tán thành|bảo trợ")
DATA += block("Trường hợp 25", "A2", "n",
    "quota ceiling floor_n threshold cap_n limit_n maximum minimum optimum range_n span_n scope_n extent scale_n magnitude intensity intensity_n",
    "hạn ngạch|trần|sàn|ngưỡng|mức trần|giới hạn|tối đa|tối thiểu|tối ưu|phạm vi|nhịp|phạm vi việc|mức độ|thang|độ lớn|cường độ|mức mạnh")
DATA += block("Tính từ học 6", "A2", "adj",
    "mandatory_adj optional_adj elective_adj core_adj specialized specialized_adj general_adj specific_adj generic unique_adj standard_adj customized tailor_made mass_produced handmade",
    "bắt buộc|tùy chọn|tự chọn|cốt lõi|chuyên sâu|chuyên biệt|chung|cụ thể|chung chung|độc nhất|chuẩn|tùy biến|may đo|sản xuất hàng loạt|làm thủ công")
DATA += block("Động từ nhóm 12", "A2", "v",
    "synchronize desynchronize coordinate orchestrate choreograph stage_v direct_v produce_v conduct_v compose_v arrange_v improvise rehearse_v debut premiere_v",
    "đồng bộ|mất đồng bộ|phối hợp|điều phối lớn|biên đạo|dàn dựng|đạo diễn|sản xuất|chỉ huy|sáng tác|phối khí|ứng tác|diễn tập|ra mắt|công diễn lần đầu")
DATA += block("Nơi nghệ 2", "A2", "n",
    "easel palette brush_n canvas_n sketchbook sketch_n drawing_n painting_n mural_n fresco mosaic collage print_n engraving lithograph watercolor oil_paint",
    "giá vẽ|bảng màu|cọ|vải vẽ|sổ phác|bản phác|bức vẽ|bức sơn|bích họa|bích họa ướt|khảm|cắt dán|bản in|khắc|in đá|màu nước|sơn dầu")
DATA += block("Tính từ cảm 10", "A2", "adj",
    "smug complacent self_satisfied conceited vain_adj modest_adj humble_adj meek timid bold_adj daring audacious reckless cautious prudent",
    "tự mãn|thoả mãn dễ dãi|hài lòng mình|kiêu căng|háo danh|khiêm tốn|khiêm nhường|hiền lành|nhút nhát|táo bạo|liều lĩnh|liều lĩnh hơn|bạt mạng|thận trọng|khôn ngoan")
DATA += block("Động từ nghĩ 7", "A2", "v",
    "itemize_v inventory_v catalog_v log_v journal_v chronicle_v document_v record_v archive_v backup_v restore_v retrieve_v recover_v salvage_v",
    "kê chi tiết|kiểm kê|lập mục|ghi nhật ký|viết nhật ký|ghi biên niên|lưu thành tài liệu|ghi lại|lưu trữ|sao lưu|khôi phục|truy xuất|lấy lại|cứu vãn")
DATA += block("Trường hợp 26", "A2", "n",
    "residue_n remnant_n leftover leftover_n scrap_n remnant remnant_n remainder remainder_n rest rest_n surplus_n excess_n overflow_n spillover",
    "cặn|phần sót|đồ thừa|thức ăn thừa|mẩu|mẩu còn|phần còn lại|phần dư|phần còn lại nữa|phần rest|phần nghỉ|thặng dư|dư|tràn|lan sang")
DATA += block("Tính từ nhóm 3", "A2", "adj",
    "interrelated interconnected interdependent independent_adj dependent_adj autonomous self_sufficient self_contained isolated_adj integrated_adj embedded nested nested_adj hierarchical flat_adj",
    "liên quan lẫn|kết nối lẫn|phụ thuộc lẫn|độc lập|phụ thuộc|tự trị|tự túc|tự chứa|cô lập|tích hợp|nhúng|lồng|lồng nhau|phân cấp|phẳng")
DATA += block("Động từ cảm 13", "A2", "v",
    "vindicate exonerate incriminate implicate_v accuse_v charge_v prosecute defend_v advocate_v plead_v testify_v swear_v vow_v promise_v guarantee_v",
    "minh oan|gỡ tội|buộc tội|liên lụy|tố cáo|truy tố|khởi tố|bào chữa|bênh|biện hộ|làm chứng|thề|nguyện|hứa|bảo đảm")
DATA += block("Nơi công 4", "A2", "n",
    "observatory_n lighthouse beacon buoy jetty pier wharf quay quay_n marina drydock shipyard dockyard dry_dock slipway boatyard",
    "đài thiên văn|hải đăng|đèn hiệu|phao|cầu tàu nhỏ|cầu tàu|bến tàu|bến|bến cảng|bến du thuyền|đà khô|xưởng tàu|xưởng đóng tàu|đà cạn|đà trượt|xưởng thuyền")
DATA += block("Tính từ kết 6", "A2", "adj",
    "optimal suboptimal peak_adj off_peak prime_adj peak_time rush_hour idle_adj dormant dormant_adj latent latent_adj active_adj inactive inert",
    "tối ưu|chưa tối ưu|đỉnh|ngoài giờ cao điểm|tốt nhất|giờ cao điểm|giờ tan tầm|nhàn|ngủ đông|nằm im|tiềm ẩn|ẩn|hoạt động|không hoạt động|trơ")
DATA += block("Động từ nhóm 13", "A2", "v",
    "quantize digitize analogize_v encode decode encrypt decrypt compress_v decompress zip_v unzip_v hash_v checksum_v validate_v sanitize_v",
    "lượng tử hóa|số hóa|ví von|mã hóa|giải mã|mã hóa mật|giải mật|nén|giải nén|nén zip|giải zip|băm|kiểm tổng|xác thực|làm sạch dữ liệu")
DATA += block("Trường hợp 27", "A2", "n",
    "widget_n gadget_n appliance_n fixture fitting_n attachment accessory_n spare_part component_n module unit_n subsystem system_n platform_n infrastructure",
    "tiện ích|đồ điện tử nhỏ|đồ gia dụng|đồ gắn cố định|phụ kiện gắn|bộ gắn|phụ kiện|phụ tùng|thành phần|mô-đun|đơn vị|hệ con|hệ thống|nền tảng|hạ tầng")
DATA += block("Tính từ cảm 11", "A2", "adj",
    "whimsical capricious fickle steadfast steadfast_adj constant_adj variable_adj changeable unchangeable mutable immutable static_adj dynamic_adj fluid_adj rigid_adj",
    "kỳ cục vui|thất thường|hay đổi|kiên định|vững lòng|bền|hay biến|dễ đổi|không đổi|hay biến đổi|bất biến|tĩnh|động|linh hoạt chảy|cứng")
DATA += block("Động từ nghĩ 8", "A2", "v",
    "tabulate_v spreadsheet_v pivot_v filter_out group_v ungroup_v nest_v unnest_v flatten_v normalize_v denormalize_v aggregate_v disaggregate_v",
    "lập bảng|tính bảng|xoay bảng|lọc ra|nhóm|bỏ nhóm|lồng|bỏ lồng|làm phẳng|chuẩn hóa|bỏ chuẩn hóa|tổng hợp|tách tổng hợp")
DATA += block("Nơi học 3", "A2", "n",
    "quadrangle cloister refectory dormitory_n common_room study_hall reading_room stacks_n carrel cubicle_n booth_n alcove niche_n nook_n",
    "sân bốn mái|hành lang tu|nhà ăn tu|ký túc|phòng chung|phòng học nhóm|phòng đọc|kho sách|ô học|ô làm việc|gian nhỏ|hốc tường|hốc|góc nhỏ")
DATA += block("Tính từ vị 3", "A2", "adj",
    "peppery garlicky oniony herby earthy nutty buttery_adj cheesy milky creamy_adj frothy fizzy still_drink carbonated uncarbonated flat_drink",
    "vị tiêu|vị tỏi|vị hành|vị rau thơm|vị đất|vị hạt|vị bơ|vị phô mai|vị sữa|béo mịn|có bọt|có ga|không ga tĩnh|có carbonat|không carbonat|bị xẹp ga")
DATA += block("Động từ cảm 14", "A2", "v",
    "uplift upend uproot upstage upscale downplay downsize downgrade upgrade_v update_v outdated_v obsolete_v supersede replace_v supplant",
    "nâng tinh thần|lật ngược|nhổ rễ|giành ánh đèn|nâng cấp sang|giảm nhẹ|cắt biên chế|hạ cấp|nâng cấp|cập nhật|làm lỗi thời|làm lỗi|thay thế mới|thay|thay chỗ")
DATA += block("Trường hợp 28", "A2", "n",
    "payload cargo_n freight_n consignment consignment_n shipment_n consignment_note bill_of_lading manifest_n waybill invoice_n receipt_n voucher_n coupon_n",
    "tải hữu ích|hàng|hàng nặng|lô gửi|hàng gửi|lô chuyển|phiếu gửi|vận đơn|bảng kê|vận đơn đường|hóa đơn|biên lai|phiếu|phiếu giảm")
DATA += block("Tính từ học 7", "A2", "adj",
    "didactic pedagogical instructional tutorial_adj self_taught self_directed self_paced guided_adj unguided_adj scaffolded unscaffolded adaptive adaptive_adj personalized_adj generic_adj",
    "mang tính dạy đời|sư phạm|hướng dẫn|kiểu hướng dẫn|tự học|tự định hướng|tự nhịp|có hướng dẫn|không hướng dẫn|có giàn giáo|không giàn giáo|thích ứng|thích nghi|cá nhân hóa|chung")
DATA += block("Động từ nhóm 14", "A2", "v",
    "tokenize lemmatize stem_v parse_v tag_v annotate_v transcribe_v transliterate romanize localize_v internationalize globalize_v regionalize_v",
    "tách token|lấy gốc từ|lấy gốc|phân tích cú pháp|gắn nhãn|chú thích|chép lời|chuyển tự|la-tinh hóa|bản địa hóa|quốc tế hóa|toàn cầu hóa|vùng hóa")
DATA += block("Nơi nghệ 3", "A2", "n",
    "conservatory_n academy_n atelier workshop_n foundry kiln kiln_n pottery ceramics_n clay_n glaze_n pigment pigment_n dye_n ink_n",
    "nhà bảo tồn nghệ|học viện nghệ|xưởng họa|xưởng|xưởng đúc|lò nung|lò gốm|đồ gốm|gốm sứ|đất sét|men|sắc tố|màu bột|thuốc nhuộm|mực")
DATA += block("Tính từ cảm 12", "A2", "adj",
    "bittersweet poignant evocative reminiscent nostalgic_adj haunting unforgettable forgettable memorable unmemorable striking unstriking vivid_adj faded_adj",
    "ngọt lẫn đắng|da diết|gợi|gợi nhớ|hoài niệm|ám ảnh|khó quên|dễ quên|đáng nhớ|không đáng nhớ|nổi bật|không nổi|sống động|phai")
DATA += block("Động từ nghĩ 9", "A2", "v",
    "operationalize instrument_v operationalise quantify_v qualify_v calibrate_v benchmark_v baseline_v triangulate_v crosscheck_v doublecheck_v sanity_check_v",
    "đưa vào vận hành|gắn công cụ|vận hành hóa|định lượng|định tính|hiệu chỉnh|đối chuẩn|lấy mốc|tam giác hóa|đối chiếu chéo|kiểm hai lần|kiểm tỉnh táo")
DATA += block("Trường hợp 29", "A2", "n",
    "workaround patch_n hotfix hotfix_n bug_n glitch defect defect_n fault_n error_n mistake_n blunder oversight lapse_n slip_n",
    "cách xử tạm|bản vá|vá nóng|bản vá nóng|lỗi|trục trặc|khuyết tật|lỗi hỏng|sự cố|lỗi sai|sai lầm|sai nghiêm trọng|sơ suất|lỡ|trượt miệng")
DATA += block("Tính từ nhóm 4", "A2", "adj",
    "backward_compatible forward_compatible compatible_adj incompatible_adj interoperable isolated_adj standalone embedded_adj bundled unbundled modular monolithic layered_adj stacked_adj",
    "tương thích lùi|tương thích tới|tương thích|không tương thích|liên thông|cô lập|độc lập chạy|nhúng sẵn|đi kèm|tách gói|mô-đun hóa|khối nguyên|phân lớp|chồng lớp")
DATA += block("Động từ cảm 15", "A2", "v",
    "onboard onboard_v offboard offboard_v migrate_v port_v fork_v merge_v rebase_v cherry_pick_v revert_v rollback_v rollforward_v",
    "đưa vào|hướng dẫn vào|đưa ra|tách ra|di trú|chuyển cổng|rẽ nhánh|sáp nhập mã|đặt lại gốc|chọn cherry|hoàn tác|lùi phiên|tiến phiên")
DATA += block("Nơi công 5", "A2", "n",
    "esplanade promenade boardwalk pier_n jetty_n breakwater seawall groyne groyne_n mole_n causeway viaduct aqueduct_n culvert",
    "đường dạo biển|đường dạo|cầu gỗ biển|cầu tàu|cầu nhỏ|đê chắn sóng|tường biển|kè vuông góc|kè|đê đá|đường đắp|cầu cạn|cống dẫn|cống")
DATA += block("Tính từ kết 7", "A2", "adj",
    "idempotent deterministic nondeterministic stochastic random_adj sequential sequential_adj concurrent concurrent_adj parallel_adj serial_adj synchronous asynchronous blocking_adj nonblocking",
    "lặp không đổi|xác định|không xác định|ngẫu nhiên thống kê|ngẫu nhiên|tuần tự|nối tiếp|đồng thời|song song chạy|song song|nối tiếp chuỗi|đồng bộ|bất đồng bộ|chặn|không chặn")
DATA += block("Động từ nhóm 15", "A2", "v",
    "shard_v partition_v replicate_v mirror_v snapshot_v checkpoint_v failover_v failback_v throttle_v debounce_v throttle throttle_again backoff_v",
    "tách mảnh|phân vùng|nhân bản|sao gương|chụp trạng thái|điểm kiểm|chuyển lỗi|chuyển về|giới hạn tốc|chống dội|hãm tốc|hãm lại|lùi dần")
DATA += block("Trường hợp 30", "A2", "n",
    "latency throughput bandwidth_n jitter packet_n datagram payload_n header_n footer_n trailer_n checksum_n hash_n digest_n signature_n",
    "độ trễ|lưu lượng thông|băng thông|độ rung gói|gói tin|gói dữ liệu|phần tải|phần đầu|phần chân|phần đuôi|tổng kiểm|băm|bản tóm mật|chữ ký số")
DATA += block("Tính từ cảm 13", "A2", "adj",
    "grounded ungrounded earthy_adj ethereal otherworldly mundane prosaic poetic poetic_adj lyrical lyrical_adj epic_adj tragic comic_adj",
    "bám đất|không bám đất|mộc|siêu thoát|siêu thế|tầm thường|văn xuôi nhạt|thơ|đậm chất thơ|trữ tình|có tính trữ tình|sử thi|bi kịch|hài")
DATA += block("Động từ nghĩ 10", "A2", "v",
    "formalize informalize standardize destandardize regularize irregularize canonicalize decanonicalize normalize_v denormalize_v homogenize heterogenize",
    "chính thức hóa|bỏ chính thức|chuẩn hóa|bỏ chuẩn|đều hóa|làm lệch|chuẩn tắc hóa|bỏ chuẩn tắc|chuẩn hóa dữ|phi chuẩn hóa|đồng nhất hóa|dị biệt hóa")
DATA += block("Nơi nghệ 4", "A2", "n",
    "proscenium apron_stage backstage wings_n flytower cyclorama scrim gaffer_tape sandbag counterweight batten_n flybar lighting_rig truss_n",
    "khung sân khấu|mép sân khấu|hậu trường|cánh gà|tháp treo|phông cong|lớp lưới mờ|băng keo gaffer|bao cát|đối trọng|thanh treo|thanh bay|giàn đèn|giàn")
DATA += block("Tính từ học 8", "A2", "adj",
    "formative summative diagnostic prognostic criterion_referenced norm_referenced ipsative comparative_adj ipsative_adj holistic analytic analytic_adj",
    "quá trình|tổng kết|chẩn đoán|tiên lượng|theo tiêu chí|theo chuẩn mẫu|tự so|so sánh|tự đối chiếu|toàn thể|phân tích|mang tính phân tích")
DATA += block("Động từ cảm 16", "A2", "v",
    "gaslight gaslight_v stonewall_v ghost_v breadcrumb_v lovebomb_v hoover_v discard_v devalue_v triangulate_v parentify_v infantalize_v",
    "bịa làm rối|bịa chuyện|im lặng chặn|bỏ mặc tin|nhử nhỏ|tấn công tình cảm|hút lại|vứt bỏ người|hạ giá người|chia để trị cảm|bắt làm cha mẹ|trẻ hóa cư xử")
DATA += block("Trường hợp 31", "A2", "n",
    "workaround_n kludge hack_n shortcut_n heuristic heuristic_n rule_of_thumb approximation_n estimate_n guesstimate ballpark_n order_of_magnitude",
    "cách xử tạm|vá chắp|mẹo kỹ thuật|đường tắt|mẹo suy|phương pháp gần|quy tắc ngón cái|xấp xỉ|ước lượng|đoán ước|vùng ước|bậc độ lớn")
DATA += block("Tính từ nhóm 5", "A2", "adj",
    "idempotent_adj reentrant threadsafe thread_unsafe lockfree waitfree blocking nonblocking_adj synchronous_adj asynchronous_adj eventual_adj strong_adj weak_adj",
    "lặp an toàn|vào lại được|an toàn luồng|không an toàn luồng|không khóa|không chờ|chặn|không chặn|đồng bộ|bất đồng bộ|cuối cùng nhất quán|mạnh|yếu")
DATA += block("Động từ nghĩ 11", "A2", "v",
    "memoize cache_v uncache_v prefetch_v precompute_v lazyload_v eagerload_v hydrate_v dehydrate_v serialize_v deserialize_v marshal_v unmarshal_v",
    "nhớ kết quả|cache|bỏ cache|tải trước|tính trước|tải lười|tải sớm|bơm dữ liệu|rút dữ liệu|tuần tự hóa|giải tuần tự|đóng gói|mở gói")
DATA += block("Nơi công 6", "A2", "n",
    "cloisters_n chapterhouse refectory_n scriptorium infirmary almonry gatehouse barbican portcullis drawbridge moat bailey keep_n donjon",
    "hành lang tu viện|nhà họp tu|nhà ăn tu viện|phòng chép sách|nhà thương tu|nhà phát chẩn|nhà cổng|tháp cổng|cửa song sắt|cầu kéo|hào|sân thành|tháp chính|tháp donjon")
DATA += block("Tính từ kết 8", "A2", "adj",
    "canonical noncanonical idiomatic unidiomatic native_like nonnative fluent_adj disfluent proficient deficient adequate inadequate sufficient_adj insufficient_adj",
    "chuẩn tắc|phi chuẩn tắc|đúng thói|không đúng thói|như bản ngữ|không bản ngữ|lưu loát|không lưu loát|thành thạo|thiếu|đủ|không đủ|đủ dùng|không đủ dùng")
DATA += block("Động từ nhóm 16", "A2", "v",
    "bootstrap_v scaffold_v stub_v mock_v fake_v spy_v stub stub_again fixture_v seed_v migrate_v rollback_v rollup_v",
    "khởi tạo nền|dựng khung|tạo stub|giả lập|làm giả|do thám mã|làm stub|làm stub nữa|gắn fixture|gieo dữ liệu|chạy migration|lùi migration|cuộn lên")
DATA += block("Trường hợp 32", "A2", "n",
    "fixture_n seed_n factory_n builder_n stub_n mock_n spy_n dummy_n fake_n double_n fake double_n test_double harness_n",
    "dữ liệu gắn|hạt giống dữ|nhà máy dữ|bộ dựng|stub|mock|spy|dummy|bản giả|bản kép|bản giả nữa|bản kép thử|bản đôi thử|khung thử")
DATA += block("Tính từ cảm 14", "A2", "adj",
    "jaded cynical sardonic ironic ironic_adj sarcastic sarcastic_adj wry dry_humor deadpan tongue_in_cheek facetious flippant earnest_adj",
    "chán đời|cynic|chua chát|mỉa|mỉa mai|châm biếm|mỉa mai lời|hài khô|hài khô khan|mặt lạnh hài|nói đùa nửa|bông đùa|bông lơn|nghiêm túc")
DATA += block("Động từ nghĩ 12", "A2", "v",
    "debunk debunk_v mythbust_v factcheck_v sourcecheck_v cross_verify_v triangulate triangulate_v audit audit_v inspect inspect_v",
    "vạch trần|bóc mẽ|phá huyền thoại|kiểm sự thật|kiểm nguồn|xác minh chéo|tam giác hóa|đối sánh ba|kiểm toán|thanh tra sổ|thanh tra|soi")
DATA += block("Nơi nghệ 5", "A2", "n",
    "greenroom dressing_room makeup_chair wardrobe_n costume_n prop_n set_n scenery backdrop cyclorama_n scrim_n trapdoor flysystem grid_n",
    "phòng chờ diễn|phòng trang điểm|ghế hóa trang|tủ đồ diễn|trang phục diễn|đạo cụ|bối cảnh|cảnh trí|phông|phông cong|lớp lưới|cửa sập|hệ thống treo|lưới trên")
DATA += block("Tính từ học 9", "A2", "adj",
    "constructivist instructivist behaviorist cognitivist sociocultural sociocultural_adj experiential experiential_adj inquiry_based project_based problem_based lecture_based",
    "kiến tạo|truyền thụ|hành vi|nhận thức|văn hóa xã hội|mang tính văn hóa xã hội|trải nghiệm|mang tính trải nghiệm|dựa hỏi|dựa dự án|dựa vấn đề|dựa bài giảng")
DATA += block("Động từ cảm 17", "A2", "v",
    "reify reify_v hypostatize essentialize essentialize_v stereotype_v other_v otherize_v tokenize_v fetishize_v exoticize_v romanticize_v",
    "vật hóa|biến thành vật|thể hóa|bản chất hóa|làm thành bản chất|rập khuôn|tha hóa người|biến thành khác|dùng làm biểu tượng|sùng bái|ngoại lai hóa|lãng mạn hóa")
DATA += block("Trường hợp 33", "A2", "n",
    "affordance constraint_n scaffolding_n fading_n modeling_n coaching_n articulation_n reflection_n exploration_n exploitation_n transfer_n generalization_n",
    "khả năng dùng|ràng buộc|giàn giáo học|rút dần chống|mô hình hóa|kèm cặp|nói ra suy nghĩ|suy ngẫm|khám phá|khai thác|chuyển giao|khái quát")
DATA += block("Tính từ nhóm 6", "A2", "adj",
    "emic etic emic_adj etic_adj insider_adj outsider_adj emic_view etic_view situated_adj decontextualized_adj contextualized_adj grounded_adj ungrounded_adj",
    "nội tại văn hóa|ngoại tại|mang tính emic|mang tính etic|người trong|người ngoài|góc trong|góc ngoài|gắn hoàn cảnh|tách ngữ cảnh|gắn ngữ cảnh|bám thực tiễn|không bám")
DATA += block("Động từ nghĩ 13", "A2", "v",
    "operationalise_v instrumentalize_v weaponize_v politicize_v medicalize_v pathologize_v normalize_v denormalize denormalize_v exceptionalize_v",
    "vận hành hóa|dùng làm công cụ|vũ khí hóa|chính trị hóa|y tế hóa|bệnh lý hóa|chuẩn hóa|phi chuẩn|bỏ chuẩn|ngoại lệ hóa")
DATA += block("Nơi công 7", "A2", "n",
    "agora forum_n agora_n stoa basilica_n forum amphitheater coliseum hippodrome circus_n arena_n stadium odeon odeon_n",
    "quảng trường Hy Lạp|diễn đàn|agora|hành lang cột|vương cung|diễn đàn La Mã|nhà hát vòng|đấu trường|trường đua|rạp vòng|đấu trường|sân vận|nhà hát nhỏ|rạp odeon")
DATA += block("Tính từ kết 9", "A2", "adj",
    "scalable unscalable elastic inelastic resilient brittle antifragile fragile_adj robust_adj antifragile_adj graceful_adj degraded_adj",
    "mở rộng được|không mở rộng được|đàn hồi|không đàn hồi|bền bỉ phục hồi|giòn|chống mong manh|mong manh|vững|chống giòn|duyên dáng suy|suy giảm")
DATA += block("Động từ nhóm 17", "A2", "v",
    "autoscale_v scale_out scale_up scale_down scale_in provision_v deprovision_v orchestrate_v choreograph_v reconcile_v converge_v diverge_v",
    "tự giãn|giãn ngang|giãn dọc|thu dọc|thu ngang|cấp phát|thu hồi cấp|điều phối|biên đạo hệ|hòa giải trạng|hội tụ|phân kỳ")
DATA += block("Trường hợp 34", "A2", "n",
    "replica_n partition_n shard_n replica replica_set quorum_n consensus_n leader_n follower_n candidate_n term_n election_n heartbeat_n",
    "bản sao|phân vùng|mảnh|bản sao nữa|nhóm sao|số phiếu đủ|đồng thuận|nút lãnh đạo|nút theo|ứng viên|nhiệm kỳ|bầu chọn|nhịp sống")
DATA += block("Tính từ cảm 15", "A2", "adj",
    "stoic stoical epicurean hedonistic ascetic puritanical austere lavish lavish_adj spartan spartan_adj sybaritic sybaritic_adj",
    "khắc kỷ|khắc kỷ tính|khoái lạc ôn hòa|khoái lạc|khổ hạnh|khắt khe thanh giáo|giản dị khắc|xa hoa|xa xỉ|giản dị Sparta|khổ hạnh Sparta|sướng mê|sướng mê tính")
DATA += block("Động từ nghĩ 14", "A2", "v",
    "axiomatize axiomatize_v postulate_v posit_v presuppose_v premise_v predicate_v entail_v implicate implicate_v presuppose presuppose_again",
    "tiên đề hóa|đặt tiên đề|đặt định đề|đặt giả|tiền giả định|làm tiền đề|vị ngữ hóa|kéo theo logic|hàm chứa|kéo vào|giả định trước|giả định sẵn")
DATA += block("Nơi nghệ 6", "A2", "n",
    "libretto score_n part_n staff_n stave_n clef_n key_signature time_signature bar_n measure_n rest_n note_n chord_n arpeggio",
    "lời opera|tổng phổ|bè|khuông nhạc|khuông|khóa nhạc|dấu giọng|dấu nhịp|ô nhịp|nhịp đo|dấu lặng|nốt|hợp âm|arpeggio")
DATA += block("Tính từ học 10", "A2", "adj",
    "phonemic phonetic phonological morphological syntactic semantic pragmatic discoursal discoursal_adj lexical grammatical ungrammatical well_formed ill_formed",
    "vị âm|ngữ âm|âm vị học|hình thái|cú pháp|ngữ nghĩa|ngữ dụng|diễn ngôn|mang tính diễn ngôn|từ vựng|ngữ pháp đúng|phi ngữ pháp|đúng hình thức|sai hình thức")
DATA += block("Động từ cảm 18", "A2", "v",
    "code_switch_v codeswitch_v calque_v loan_v borrow_v nativize_v nativise_v pidginize_v creolize_v decreolize_v",
    "chuyển mã|đổi mã|dịch phỏng|vay|mượn|bản địa hóa|bản ngữ hóa|biến thành pidgin|creole hóa|giảm creole")
DATA += block("Trường hợp 35", "A2", "n",
    "morpheme phoneme grapheme lexeme lemma_n stem_n root_n affix prefix suffix infix circumfix clitic clitic_n",
    "hình vị|âm vị|tự vị|từ vị|dạng gốc|gốc từ|rễ từ|phụ tố|tiền tố|hậu tố|trung tố|vòng tố|clitic|từ dính")
DATA += block("Tính từ nhóm 7", "A2", "adj",
    "productive unproductive transparent_adj opaque_adj compositional noncompositional idiomatic_adj literal_adj figurative_adj metaphorical metonymic synecdochic",
    "năng sản|không năng sản|trong suốt nghĩa|mờ nghĩa|hợp thành|không hợp thành|thành ngữ|nghĩa đen|nghĩa bóng|ẩn dụ|hoán dụ|đề dụ")
DATA += block("Động từ nghĩ 15", "A2", "v",
    "nominalize verbalize adjectivize adverbialize passivize activize causativize inchoativize inchoative_v dative_shift_v",
    "danh từ hóa|động từ hóa|tính từ hóa|trạng từ hóa|bị động hóa|chủ động hóa|gây khiến hóa|khởi phát hóa|làm khởi phát|chuyển tặng cách")
DATA += block("Nơi công 8", "A2", "n",
    "scriptorium_n library_n carrel_n cubicle cubicle_n alcove_n oriel_n bay_window clerestory triforium triforium_n",
    "phòng chép|thư viện|ô đọc|ô làm|ô nhỏ|hốc|cửa lồi|cửa sổ lồi|dãy cửa cao|hành lang trên|tầng triforium")
DATA += block("Tính từ kết 10", "A2", "adj",
    "marked unmarked marked_adj unmarked_adj default_adj nondefault_adj privileged_adj unprivileged_adj markedness_adj unmarkedness_adj",
    "có đánh dấu|không đánh dấu|mang tính đánh dấu|không mang đánh dấu|mặc định|không mặc định|được ưu|không được ưu|có tính đánh dấu|không có tính đánh dấu")
DATA += block("Động từ nhóm 18", "A2", "v",
    "front_v topicalize_v focus_v cleft_v pseudocleft_v extrapose_v postpone_v heavy_np_shift_v scrambling_v",
    "đưa ra trước|chủ đề hóa|tiêu điểm hóa|cleft hóa|giả cleft|đưa ra ngoài|đưa ra sau|dịch NP nặng|xáo trộn thứ tự")
DATA += block("Trường hợp 36", "A2", "n",
    "anaphora cataphora exophora endophora deixis deictic_n anaphor cataphor antecedent_n postcedent_n",
    "hồi chỉ|xuôi chỉ|ngoại chỉ|nội chỉ|từ chỉ xuất|từ deixis|từ hồi chỉ|từ xuôi chỉ|tiền ngữ|hậu ngữ")
DATA += block("Tính từ cảm 16", "A2", "adj",
    "anaphoric cataphoric deictic anaphoric_adj cataphoric_adj exophoric endophoric indexical indexical_adj",
    "hồi chỉ tính|xuôi chỉ tính|chỉ xuất|mang tính hồi chỉ|mang tính xuôi chỉ|ngoại chỉ tính|nội chỉ tính|chỉ mục|mang tính chỉ mục")
DATA += block("Động từ nghĩ 16", "A2", "v",
    "anaphorize cataphorize deicticize indexicalize contextualize decontextualize recontextualize historicize dehistoricize",
    "hồi chỉ hóa|xuôi chỉ hóa|chỉ xuất hóa|chỉ mục hóa|gắn ngữ cảnh|tách ngữ cảnh|gắn lại ngữ cảnh|lịch sử hóa|bỏ lịch sử")
DATA += block("Nơi nghệ 7", "A2", "n",
    "proscenium_n thrust_stage arena_stage blackbox_n amphitheatre_n hippodrome_n odeon_n lyceum_n",
    "khung proscenium|sân thò|sân vòng|hộp đen|nhà hát vòng|trường đua ngựa|nhà hát odeon|lyceum")
DATA += block("Tính từ học 11", "A2", "adj",
    "diegetic nondiegetic metadiegetic extradiegetic homodiegetic heterodiegetic autodiegetic",
    "trong chuyện kể|ngoài chuyện kể|siêu chuyện kể|ngoại chuyện kể|đồng chuyện kể|dị chuyện kể|tự chuyện kể")
DATA += block("Động từ cảm 19", "A2", "v",
    "narrate_v recount_v retell_v relive_v reenact_v dramatize_v fictionalize_v mythologize_v demythologize_v",
    "kể|kể lại|kể lần nữa|sống lại|tái hiện|kịch hóa|hư cấu hóa|huyền thoại hóa|giải huyền thoại")
DATA += block("Trường hợp 37", "A2", "n",
    "diegesis mimesis diegesis_n mimesis_n fabula syuzhet plot_n story_n narrative_n discourse_n",
    "lời kể|bắt chước|thế giới kể|sự bắt chước|cốt sự kiện|cách kể|cốt truyện|câu chuyện|lời tự sự|diễn ngôn kể")
DATA += block("Tính từ nhóm 8", "A2", "adj",
    "mimetic diegetic_adj narrative_adj lyrical_adj dramatic_adj epic_adj tragic_adj comic comic_adj satiric satiric_adj",
    "bắt chước tính|kể chuyện tính|tự sự|trữ tình|kịch tính|sử thi|bi|hài|hài tính|châm biếm|mang tính châm biếm")
DATA += block("Động từ nghĩ 17", "A2", "v",
    "emplot emplot_v narrativize_v lyricize_v dramatize dramatize_v epicize_v satirize_v parody_v pastiche_v",
    "dựng cốt|gắn cốt truyện|tự sự hóa|trữ tình hóa|kịch hóa|làm thành kịch|sử thi hóa|châm biếm|nhại|bắt chước phong cách")
DATA += block("Nơi công 9", "A2", "n",
    "agora_n forum_n agora forum basilica_n stoa_n palaestra gymnasium_n thermae aqueduct_n cloaca_n",
    "agora Hy Lạp|diễn đàn La|quảng trường họp|diễn đàn|vương cung thánh|hành lang cột Hy|sân vật|nhà tập|nhà tắm La|cống dẫn nước|cống ngầm")
DATA += block("Tính từ kết 11", "A2", "adj",
    "classical neoclassical baroque rococo romantic realist realist_adj naturalist impressionist expressionist cubist surrealist",
    "cổ điển|tân cổ điển|baroque|rococo|lãng mạn|hiện thực|hiện thực tính|tự nhiên chủ nghĩa|ấn tượng|biểu hiện|lập thể|siêu thực")
DATA += block("Động từ cảm 20", "A2", "v",
    "classicize neoclassicize romanticize_v realize_v naturalize impressionize expressionize cubize surrealize_v",
    "cổ điển hóa|tân cổ điển hóa|lãng mạn hóa|hiện thực hóa|tự nhiên hóa|ấn tượng hóa|biểu hiện hóa|lập thể hóa|siêu thực hóa")
DATA += block("Trường hợp 38", "A2", "n",
    "genre subgenre microgenre megagenre canon_n corpus_n oeuvre_n canon corpus anthology_n omnibus_n",
    "thể loại|thể loại con|thể loại siêu nhỏ|thể loại lớn|kinh điển|ngữ liệu|toàn tập|tuyển kinh|kho ngữ liệu|hợp tuyển|toàn tập dày")
DATA += block("Tính từ học 12", "A2", "adj",
    "canonical_adj apocryphal pseudepigraphic anonymous_adj pseudonymous_adj eponymous_adj homonymous_adj synonymous_adj antonymous_adj",
    "thuộc kinh điển|ngụy thư|ngụy danh tác|vô danh|bút danh|cùng tên nhân vật|đồng âm|đồng nghĩa|trái nghĩa")
DATA += block("Động từ nghĩ 18", "A2", "v",
    "anthologize_v canonize_v decanonize_v attribute_v misattribute_v reattribute_v anonymize_v deanonymize_v",
    "đưa vào hợp tuyển|đưa vào kinh điển|rút khỏi kinh điển|gán tác giả|gán nhầm|gán lại|ẩn danh|bỏ ẩn danh")
DATA += block("Nơi nghệ 8", "A2", "n",
    "folio quarto octavo duodecimo broadsheet tabloid quarto_n octavo_n colophon_n frontispiece_n",
    "khổ folio|khổ quarto|khổ octavo|khổ mười hai|tờ rộng|tabloid|bản quarto|bản octavo|nơi in cột|tranh đầu sách")
DATA += block("Tính từ cảm 17", "A2", "adj",
    "leatherbound clothbound paperbound hardbound softbound unbound_adj sewn_adj glued_adj coptic_adj",
    "bìa da|bìa vải|bìa giấy|bìa cứng|bìa mềm|chưa đóng|khâu chỉ|dán keo|đóng kiểu Copt")
DATA += block("Động từ nhóm 19", "A2", "v",
    "bind_book_v rebind_v unbind_v sew_v glue_v case_in_v case_out_v gild_v marbled_v",
    "đóng sách|đóng lại|tháo gáy sách|khâu|dán|dán bìa vào|tháo bìa|mạ vàng|làm vân đá")
DATA += block("Trường hợp 39", "A2", "n",
    "endpaper flyleaf pastedown hinge_n joint_n spine_n headband tailband bookmark_n ribbon_n",
    "tờ lót bìa|tờ ruồi|tờ dán bìa|bản lề sách|khớp gáy|gáy sách|dải đầu|dải đuôi|dấu trang|ruy băng trang")
DATA += block("Tính từ nhóm 9", "A2", "adj",
    "foxed foxed_adj wormed wormed_adj dampstained sunned sunned_adj cocked cocked_adj shaken shaken_adj",
    "có đốm cáo|bị đốm|bị mọt|có mọt|ố ẩm|phơi nắng|bị nắng|bị vênh|vênh gáy|bị long|long gáy")
DATA += block("Động từ nghĩ 19", "A2", "v",
    "collate_v conjugate_v decline_v inflect_v derive_v backform_v clip_v blend_v calque calque_v",
    "đối chiếu trang|chia động từ|biến cách|biến tố|dẫn xuất|tạo ngược|cắt ngắn|pha trộn từ|dịch phỏng|phỏng dịch")
DATA += block("Nơi công 10", "A2", "n",
    "bindery bindery_n paper_mill paper_mill_n typefoundry typefoundry_n printshop printshop_n",
    "xưởng đóng sách|nơi đóng sách|nhà máy giấy|xưởng giấy|xưởng đúc chữ|nơi đúc chữ|xưởng in|tiệm in")
DATA += block("Tính từ kết 12", "A2", "adj",
    "incunabular postincunabular manuscript_adj typescript_adj holographic_adj autograph_adj apograph_adj",
    "thuộc sách in sớm|sau thời in sớm|chép tay|đánh máy|viết tay tác giả|chữ ký tác giả|sao chép tay")
DATA += block("Động từ cảm 21", "A2", "v",
    "illuminate_v rubricate_v historiate_v miniature_v gild gild_v burnish_v tool_v stamp stamp_v",
    "vẽ vàng sách|viết đỏ|vẽ sử vào sách|vẽ tiểu họa|mạ vàng|dát vàng|đánh bóng|dập hoa|đóng dấu|dập nổi")
DATA += block("Trường hợp 40", "A2", "n",
    "rubric miniature_n historiated_initial inhabited_initial inhabited_initial_n colophon catchword signature_n",
    "chữ đỏ|tiểu họa|chữ cái có chuyện|chữ cái có hình|chữ cái có người|lời kết sách|chữ bắt|kẹp chữ in")
DATA += block("Tính từ học 13", "A2", "adj",
    "palimpsest palimpsestic overwritten overwritten_adj erased_adj scraped_adj reused_adj recycled_adj",
    "cạo viết đè|mang tính cạo viết|viết đè|bị viết đè|bị xóa|bị cạo|dùng lại|tái chế")
DATA += block("Động từ nghĩ 20", "A2", "v",
    "palimpsest_v overwrite_v underwrite_v scrape_v pumice_v reuse_v recycle_v reclaim_v",
    "cạo viết lại|viết đè|bảo lãnh viết|cạo|chà đá bọt|dùng lại|tái chế|lấy lại")
DATA += block("Nơi nghệ 9", "A2", "n",
    "scriptorium chancery chancery_n notary_n scrivener_n copyist_n illuminator_n rubricator_n",
    "phòng chép sách|văn phòng chưởng ấn|chưởng ấn|công chứng|thầy cò chữ|người chép|thợ vẽ vàng|thợ viết đỏ")
DATA += block("Tính từ cảm 18", "A2", "adj",
    "scribal notarial notarial_adj documentary_adj archival_adj diplomatic_adj paleographic paleographic_adj",
    "thuộc thợ chép|công chứng|mang tính công chứng|tài liệu|lưu trữ|ngoại giao văn bản|cổ tự|mang tính cổ tự")
DATA += block("Động từ nhóm 20", "A2", "v",
    "transcribe transcribe_v transliterate_v transcribe_again paleograph_v date_v localize localize_v",
    "chép lại|phiên âm viết|chuyển tự|chép lần nữa|đọc cổ tự|định niên đại|định nơi|bản địa hóa")
DATA += block("Trường hợp 41", "A2", "n",
    "ductus ductus_n ductus_letter aspect_n module_n minim_n serif_n stem stem_letter",
    "nét viết|đường nét chữ|nét chữ|dáng chữ|mô-đun chữ|nét minim|chân chữ|thân chữ|nét thân")
DATA += block("Tính từ nhóm 10", "A2", "adj",
    "uncial half_uncial carolingian gothic_adj humanistic italic_adj roman_adj blackletter_adj",
    "uncial|nửa uncial|carolingian|gothic|nhân văn|nghiêng italic|roman|chữ đen")
DATA += block("Động từ nghĩ 21", "A2", "v",
    "majuscule_v minuscule_v capitalize_v uncapitalize_v italicize italicize_v romanize_v blackletter_v",
    "viết hoa lớn|viết thường nhỏ|viết hoa|bỏ hoa|in nghiêng|làm nghiêng|làm roman|làm chữ đen")
DATA += block("Nơi công 11", "A2", "n",
    "majuscule minuscule capital_n small_n uppercase_n lowercase_n smallcap_n titling_n",
    "chữ hoa lớn|chữ thường nhỏ|chữ hoa|chữ nhỏ|chữ uppercase|chữ lowercase|chữ small cap|chữ tiêu đề")
DATA += block("Tính từ kết 13", "A2", "adj",
    "ligatured unligatured kerned unkerned tracked tracked_adj leaded unleaded_adj",
    "có chữ nối|không chữ nối|đã kern|chưa kern|đã giãn chữ|giãn tracking|đã giãn dòng|chưa giãn dòng")
DATA += block("Động từ cảm 22", "A2", "v",
    "kern_v track_v lead_v ligature_v contextualize_v swash_v alternate_v",
    "kern chữ|giãn tracking|giãn leading|nối chữ|gắn ngữ cảnh chữ|viết swash|dùng chữ thay")
DATA += block("Trường hợp 42", "A2", "n",
    "kerning tracking leading ligature_n contextual_alternate swash_n oldstyle_figure lining_figure",
    "kern|tracking|leading|chữ nối|chữ thay theo ngữ cảnh|nét swash|số oldstyle|số lining")
DATA += block("Tính từ học 14", "A2", "adj",
    "proportional monospaced monospaced_adj tabular_adj oldstyle lining_adj superscript_adj subscript_adj",
    "tỷ lệ|đều nét|cố định nét|bảng|oldstyle|lining|chỉ số trên|chỉ số dưới")
DATA += block("Động từ nghĩ 22", "A2", "v",
    "superscript_v subscript_v smallcap_v titling_v tabularize_v proportionalize_v",
    "đưa lên chỉ số|đưa xuống chỉ số|small cap hóa|tiêu đề hóa|bảng hóa|tỷ lệ hóa")
DATA += block("Nơi nghệ 10", "A2", "n",
    "typeface typeface_n font_n font_family weight_n width_n optical_size grade_n",
    "typeface|mặt chữ|phông|họ phông|độ đậm|độ rộng|cỡ quang|độ grade")
DATA += block("Tính từ cảm 19", "A2", "adj",
    "light_weight regular_weight medium_weight semibold bold_weight extrabold black_weight thin_weight",
    "mảnh|thường|trung|semi đậm|đậm|rất đậm|đen|rất mảnh")
DATA += block("Động từ nhóm 21", "A2", "v",
    "embolden_v lighten_v condense_v extend_v italicize_v unitalicize_v oblique_v unoblique_v",
    "làm đậm|làm mảnh|làm hẹp|làm rộng|nghiêng|bỏ nghiêng|xiên|bỏ xiên")
DATA += block("Trường hợp 43", "A2", "n",
    "x_height cap_height ascender_n descender_n baseline_n meanline_n overshoot_n",
    "chiều x|chiều hoa|nét lên|nét xuống|đường đáy|đường giữa|độ tràn")
DATA += block("Tính từ nhóm 11", "A2", "adj",
    "humanist geometric neo_grotesque grotesque oldstyle_adj transitional modern_adj didone_adj",
    "nhân văn|hình học|tân grotesque|grotesque|oldstyle|chuyển tiếp|hiện đại|didone")
DATA += block("Động từ nghĩ 23", "A2", "v",
    "humanize_v geometrize_v grotesquify_v didonize_v transitionalize_v",
    "nhân văn hóa chữ|hình học hóa|grotesque hóa|didone hóa|chuyển tiếp hóa")
DATA += block("Nơi công 12", "A2", "n",
    "foundry_n punch_n matrix_n mould_n sort_n typecase_n composing_stick galley_n",
    "xưởng đúc chữ|đục chữ|khuôn chữ|khuôn đúc|con chữ|khay chữ|thước xếp chữ|khay galley")
DATA += block("Tính từ kết 14", "A2", "adj",
    "hot_metal cold_type phototype digital_adj variable_adj static_adj opentype_adj truetype_adj",
    "kim loại nóng|chữ nguội|quang chữ|số|biến thiên|tĩnh|opentype|truetype")
DATA += block("Động từ cảm 23", "A2", "v",
    "cast_type_v compose_v impose_v proof_v correct_v revise_v lockup_v unlock_v",
    "đúc chữ|xếp chữ|imposing|in thử|sửa|hiệu đính|khóa khuôn|mở khuôn")
DATA += block("Trường hợp 44", "A2", "n",
    "forme chase_n quoin_n furniture_n leading_n reglet_n slug_n space_n",
    "khuôn in|khung chase|nêm quoin|đồ chèn|thanh giãn dòng|thanh gỗ|thanh slug|khoảng chữ")
DATA += block("Tính từ học 15", "A2", "adj",
    "justified ragged_left ragged_right centered_adj flush_left flush_right justified_adj unjustified_adj",
    "căn đều|răng cưa trái|răng cưa phải|căn giữa|căn trái sát|căn phải sát|đã căn đều|chưa căn đều")
DATA += block("Động từ nghĩ 24", "A2", "v",
    "justify unjustify center_v rag_v hyphenate_v dehyphenate_v break_v nobreak_v",
    "căn đều|bỏ căn đều|căn giữa|để răng cưa|gạch nối|bỏ gạch nối|ngắt|không ngắt")
DATA += block("Nơi nghệ 11", "A2", "n",
    "widow orphan_n river_n rive_n lake_n hole_n stack_n hyphen_stack",
    "dòng góa|dòng mồ côi|sông trắng|khe trắng|hồ trắng|lỗ trắng|chồng gạch nối|cột gạch nối")
DATA += block("Tính từ cảm 20", "A2", "adj",
    "widowed orphaned rivered gappy gappy_adj stacked stacked_adj loose_set tight_set",
    "có dòng góa|có dòng mồ côi|có sông trắng|thưa lỗ|có lỗ|chồng gạch|bị chồng|set lỏng|set chặt")
DATA += block("Động từ nhóm 22", "A2", "v",
    "unwidow_v unorphan_v deriver_v reflow_v reflow rebreak_v rejustify_v",
    "sửa dòng góa|sửa dòng mồ côi|sửa sông trắng|chảy lại chữ|chảy chữ lại|ngắt lại|căn đều lại")
DATA += block("Trường hợp 45", "A2", "n",
    "em_quad en_quad thin_space hair_space punch_space figure_space punctuation_space nbsp_n",
    "ô em|ô en|khoảng mỏng|khoảng tóc|khoảng đục|khoảng số|khoảng dấu|khoảng không ngắt")
DATA += block("Tính từ nhóm 12", "A2", "adj",
    "breaking nonbreaking breaking_adj nonbreaking_adj glue_adj penalty_adj infinite_penalty_adj",
    "ngắt được|không ngắt|mang tính ngắt|mang tính không ngắt|dính|phạt ngắt|phạt vô hạn")
DATA += block("Động từ nghĩ 25", "A2", "v",
    "glue_v unglue_v penalize_v unpenalize_v box_v unbox_v",
    "dính khoảng|bỏ dính|phạt ngắt|bỏ phạt|đóng hộp|mở hộp")
DATA += block("Nơi công 13", "A2", "n",
    "hbox vbox vbox_n hbox_n glue_n kern_n penalty_n discardable_n",
    "hộp ngang|hộp dọc|v-box|h-box|keo TeX|kern TeX|phạt TeX|phần bỏ được")
DATA += block("Tính từ kết 15", "A2", "adj",
    "discardable nondiscardable shrinkable stretchable shrinkable_adj stretchable_adj finite_adj",
    "bỏ được|không bỏ được|co được|giãn được|có thể co|có thể giãn|hữu hạn")
DATA += block("Động từ cảm 24", "A2", "v",
    "shrink_v stretch stretch_v shrink shrink_glue_v stretch_glue_v",
    "co|giãn|kéo giãn|co lại|co keo|giãn keo")
DATA += block("Trường hợp 46", "A2", "n",
    "badness fitness_n demerits_n hyphenation_n exception_n pattern_n",
    "độ xấu|độ vừa|điểm phạt|gạch nối từ|ngoại lệ|mẫu gạch nối")
DATA += block("Tính từ học 16", "A2", "adj",
    "overfull underfull overfull_adj underfull_adj tight_adj loose_adj decent_adj",
    "tràn|thiếu|bị tràn|bị thiếu|chặt|lỏng|ổn")
DATA += block("Động từ nghĩ 26", "A2", "v",
    "overfull_v underfull_v hbox_v vbox_v pack_v unpack_v",
    "làm tràn|làm thiếu|đóng hbox|đóng vbox|đóng gói|mở gói")
DATA += block("Nơi nghệ 12", "A2", "n",
    "plain_tex latex_n context_n xetex_n luatex_n pdftex_n",
    "plain TeX|LaTeX|ConTeXt|XeTeX|LuaTeX|pdfTeX")
DATA += block("Tính từ cảm 21", "A2", "adj",
    "tex_adj latex_adj context_adj xetex_adj luatex_adj pdftex_adj",
    "thuộc TeX|thuộc LaTeX|thuộc ConTeXt|thuộc XeTeX|thuộc LuaTeX|thuộc pdfTeX")
DATA += block("Động từ nhóm 23", "A2", "v",
    "tex_v latex_v xetex_v luatex_v pdftex_v context_v",
    "chạy TeX|chạy LaTeX|chạy XeTeX|chạy LuaTeX|chạy pdfTeX|chạy ConTeXt")
DATA += block("Trường hợp 47", "A2", "n",
    "macro_n token_n tokenlist_n box_n register_n count_n dimen_n skip_n",
    "macro|token|danh sách token|hộp|thanh ghi|biến đếm|biến kích|biến skip")
DATA += block("Tính từ nhóm 13", "A2", "adj",
    "expandable unexpandable expandable_adj protected_adj long_adj outer_adj",
    "mở rộng được|không mở rộng được|mang tính mở rộng|được bảo vệ|dài|outer")
DATA += block("Động từ nghĩ 27", "A2", "v",
    "expand_v unexpand_v protect_v unprotect_v let_v def_v edef_v xdef_v",
    "mở rộng|không mở rộng|bảo vệ|bỏ bảo vệ|gán let|định nghĩa|định nghĩa mở|định nghĩa toàn cục mở")
DATA += block("Nơi công 14", "A2", "n",
    "catcode_n mathcode_n delcode_n sfcode_n lccode_n uccode_n",
    "mã loại|mã toán|mã delimiter|mã spacefactor|mã chữ thường|mã chữ hoa")
DATA += block("Tính từ kết 16", "A2", "adj",
    "letter_cat other_cat math_cat comment_cat ignored_cat spacer_cat",
    "loại chữ|loại khác|loại toán|loại chú thích|loại bỏ qua|loại khoảng")
DATA += block("Động từ cảm 25", "A2", "v",
    "catcode_v mathcode_v delcode_v sfcode_v lccode_v uccode_v",
    "đặt mã loại|đặt mã toán|đặt mã delimiter|đặt mã spacefactor|đặt mã thường|đặt mã hoa")
DATA += block("Trường hợp 48", "A2", "n",
    "group_n scope_n local_n global_n assignment_n prefix_n",
    "nhóm|phạm vi|cục bộ|toàn cục|phép gán|tiền tố")
DATA += block("Tính từ học 17", "A2", "adj",
    "local_adj global_adj inner_adj outer outer_adj long long_adj",
    "cục bộ|toàn cục|trong|ngoài|mang tính ngoài|dài|mang tính dài")
DATA += block("Động từ nghĩ 28", "A2", "v",
    "begingroup_v endgroup_v aftergroup_v global_v long_v outer_v",
    "mở nhóm|đóng nhóm|sau nhóm|toàn cục hóa|làm dài|làm outer")
DATA += block("Nơi nghệ 13", "A2", "n",
    "math_mode text_mode display_mode restricted_mode vertical_mode horizontal_mode",
    "mode toán|mode chữ|mode display|mode hạn chế|mode dọc|mode ngang")
DATA += block("Tính từ cảm 22", "A2", "adj",
    "inline_adj display_adj cramped_adj uncramped_adj script_adj scriptscript_adj",
    "trong dòng|display|chật|không chật|chỉ số|chỉ số nhỏ")
DATA += block("Động từ nhóm 24", "A2", "v",
    "displaystyle_v textstyle_v scriptstyle_v scriptscriptstyle_v cramped_v uncramped_v",
    "style display|style chữ|style chỉ số|style chỉ số nhỏ|làm chật|bỏ chật")
DATA += block("Trường hợp 49", "A2", "n",
    "nucleus_n superscript subscript_n prescript_n accent_n radical_n",
    "nhân|chỉ số trên|chỉ số dưới|chỉ số trước|dấu accent|căn")
DATA += block("Tính từ nhóm 14", "A2", "adj",
    "ordinary_math op_math bin_math rel_math open_math close_math punct_math inner_math",
    "toán thường|toán toán tử|toán hai ngôi|toán quan hệ|toán mở|toán đóng|toán dấu|toán trong")
DATA += block("Động từ nghĩ 29", "A2", "v",
    "mathord_v mathop_v mathbin_v mathrel_v mathopen_v mathclose_v mathpunct_v mathinner_v",
    "đặt toán thường|đặt toán tử|đặt hai ngôi|đặt quan hệ|đặt mở|đặt đóng|đặt dấu|đặt trong")
DATA += block("Nơi công 15", "A2", "n",
    "fraction_n overline_n underline_n widehat_n widetilde_n overbrace_n underbrace_n",
    "phân số|gạch trên|gạch dưới|mũ rộng|ngã rộng|ngoặc trên|ngoặc dưới")
DATA += block("Tính từ kết 17", "A2", "adj",
    "stacked_math unstacked_math continued_adj uncontinued_adj aligned_adj unaligned_adj",
    "chồng toán|không chồng|tiếp diễn|không tiếp diễn|căn hàng|không căn hàng")
DATA += block("Động từ cảm 26", "A2", "v",
    "over_v under_v atop_v choose_v frac_v dfrac_v tfrac_v",
    "đặt trên|đặt dưới|đặt atop|tổ hợp|phân số|phân số display|phân số chữ")
DATA += block("Trường hợp 50", "A2", "n",
    "matrix_n pmatrix_n bmatrix_n vmatrix_n Vmatrix_n cases_n aligned_n",
    "ma trận|ma trận ngoặc|ma trận vuông|ma trận định thức|ma trận đôi|trường hợp|hàng căn")
DATA += block("Tính từ học 18", "A2", "adj",
    "square_matrix rectangular_matrix diagonal_adj identity_adj sparse_adj dense_adj",
    "ma trận vuông|ma trận chữ nhật|chéo|đơn vị|thưa|đặc")
DATA += block("Động từ nghĩ 30", "A2", "v",
    "transpose_v invert_v adjoint_v determinant_v trace_v rank_v",
    "chuyển vị|nghịch đảo|liên hợp|định thức|vết|hạng")
DATA += block("Nơi nghệ 14", "A2", "n",
    "eigenvalue eigenvector eigenspace spectrum_n kernel_n image_n cokernel_n",
    "giá trị riêng|vector riêng|không gian riêng|phổ|hạt nhân|ảnh|đồng hạt nhân")
DATA += block("Tính từ cảm 23", "A2", "adj",
    "symmetric antisymmetric hermitian unitary orthogonal orthonormal diagonalizable_adj",
    "đối xứng|phản đối xứng|hermit|unita|trực giao|trực chuẩn|chéo hóa được")
DATA += block("Động từ nhóm 25", "A2", "v",
    "diagonalize_v orthogonalize_v orthonormalize_v unitarize_v hermitize_v",
    "chéo hóa|trực giao hóa|trực chuẩn hóa|unita hóa|hermit hóa")
DATA += block("Trường hợp 51", "A2", "n",
    "commutator anticommutator bracket_n lie_bracket poisson_bracket jordan_product",
    "giao hoán tử|phản giao hoán tử|ngoặc|ngoặc Lie|ngoặc Poisson|tích Jordan")
DATA += block("Tính từ nhóm 15", "A2", "adj",
    "commutative noncommutative associative nonassociative distributive nondistributive",
    "giao hoán|không giao hoán|kết hợp|không kết hợp|phân phối|không phân phối")
DATA += block("Động từ nghĩ 31", "A2", "v",
    "commute_v associate_v distribute_v invert invert_v cancel_v",
    "giao hoán|kết hợp|phân phối|nghịch đảo|đảo|rút gọn")
DATA += block("Nơi công 16", "A2", "n",
    "group_n ring_n field_n module_n algebra_n category_n functor_n",
    "nhóm|vành|trường|mô-đun|đại số|phạm trù|hàm tử")
DATA += block("Tính từ kết 18", "A2", "adj",
    "abelian nonabelian cyclic_adj finitely_generated free_adj projective_adj injective_adj",
    "abel|không abel|cyclic|hữu hạn sinh|tự do|xạ ảnh|xạ nội")
DATA += block("Động từ cảm 27", "A2", "v",
    "abelianize_v cyclicize_v projectivize_v injectivize_v localize_v complete_v",
    "abel hóa|cyclic hóa|xạ ảnh hóa|xạ nội hóa|địa phương hóa|đầy đủ hóa")
DATA += block("Trường hợp 52", "A2", "n",
    "homomorphism isomorphism endomorphism automorphism monomorphism epimorphism",
    "cùng cấu|đẳng cấu|tự cấu|tự đẳng cấu|đơn cấu|toàn cấu")
DATA += block("Tính từ học 19", "A2", "adj",
    "homomorphic isomorphic endomorphic automorphic monomorphic epimorphic",
    "cùng cấu tính|đẳng cấu tính|tự cấu tính|tự đẳng cấu tính|đơn cấu tính|toàn cấu tính")
DATA += block("Động từ nghĩ 32", "A2", "v",
    "homomorph_v isomorph_v endomorph_v automorph_v monomorph_v epimorph_v",
    "cùng cấu hóa|đẳng cấu hóa|tự cấu hóa|tự đẳng cấu hóa|đơn cấu hóa|toàn cấu hóa")
DATA += block("Nơi nghệ 15", "A2", "n",
    "exact_sequence chain_complex cochain_complex homology_n cohomology_n spectral_sequence",
    "dãy khớp|phức xích|phức đối xích|đồng điều|đối đồng điều|dãy phổ")
DATA += block("Tính từ cảm 24", "A2", "adj",
    "exact_adj acyclic_adj chain_homotopic_adj quasi_isomorphic_adj derived_adj triangulated_adj",
    "khớp|acyclic|đồng luân xích|tựa đẳng cấu|dẫn xuất|tam giác hóa")
DATA += block("Động từ nhóm 26", "A2", "v",
    "resolve_v coresolve_v derive_v triangulate triangulate_v localize localize_alg_v",
    "giải|đối giải|dẫn xuất|tam giác hóa|làm tam giác|địa phương hóa|địa phương đại số")
DATA += block("Trường hợp 53", "A2", "n",
    "sheaf_n presheaf_n stack_n topos_n site_n cover_n",
    "bó|tiền bó|stack|topos|site Grothendieck|phủ")
DATA += block("Tính từ nhóm 16", "A2", "adj",
    "sheafy presheafy representable_adj corepresentable_adj geometric_adj algebraic_adj",
    "mang tính bó|mang tính tiền bó|biểu diễn được|đối biểu diễn được|hình học|đại số")
DATA += block("Động từ nghĩ 33", "A2", "v",
    "sheafify_v presheafify_v stackify_v geometrize geometrize_v algebrize_v",
    "bó hóa|tiền bó hóa|stack hóa|hình học hóa|làm hình học|đại số hóa")
DATA += block("Nơi công 17", "A2", "n",
    "scheme_n variety_n manifold_n orbifold_n stack stack_alg_n gerbe_n",
    "lược đồ|đa tạp đại số|đa tạp|orbifold|stack|stack đại số|gerbe")
DATA += block("Tính từ kết 19", "A2", "adj",
    "smooth_adj singular_adj regular_adj Cohen_Macaulay Gorenstein Calabi_Yau",
    "trơn|kỳ dị|chính quy|Cohen-Macaulay|Gorenstein|Calabi-Yau")
DATA += block("Động từ cảm 28", "A2", "v",
    "smoothen_v desingularize_v resolve_singularity_v compactify_v decompactify_v",
    "làm trơn|khử kỳ dị|giải kỳ dị|compact hóa|bỏ compact")
DATA += block("Trường hợp 54", "A2", "n",
    "divisor_n line_bundle vector_bundle principal_bundle gerbe gerbe_n",
    "ước|bó đường|bó vector|bó chính|gerbe|gerbe nữa")
DATA += block("Tính từ học 20", "A2", "adj",
    "ample_adj very_ample nef_adj big_adj effective_adj numerically_adj",
    "ample|rất ample|nef|lớn|hiệu quả|số trị")
DATA += block("Động từ nghĩ 34", "A2", "v",
    "amplify_v nefify_v effectivize_v numerify_v pullback_v pushforward_v",
    "làm ample|làm nef|hiệu quả hóa|số trị hóa|kéo về|đẩy đi")
DATA += block("Nơi nghệ 16", "A2", "n",
    "cohomology_ring chow_ring grothendieck_ring k_theory_n morse_theory_n hodge_theory_n",
    "vành đối đồng điều|vành Chow|vành Grothendieck|K-lý thuyết|lý thuyết Morse|lý thuyết Hodge")
DATA += block("Tính từ cảm 25", "A2", "adj",
    "hodge_adj morse_adj grothendieck_adj chow_adj motivic_adj derived_motivic_adj",
    "Hodge|Morse|Grothendieck|Chow|động cơ|động cơ dẫn xuất")
DATA += block("Động từ nhóm 27", "A2", "v",
    "hodgeify_v morseify_v motivize_v derive derive_v sixfunctor_v",
    "Hodge hóa|Morse hóa|động cơ hóa|dẫn xuất|làm dẫn xuất|sáu hàm tử")
DATA += block("Trường hợp 55", "A2", "n",
    "six_functors exceptional_pullback exceptional_pushforward duality_n biduality_n",
    "sáu hàm tử|kéo về đặc biệt|đẩy đi đặc biệt|đối ngẫu|đối ngẫu kép")
DATA += block("Tính từ nhóm 17", "A2", "adj",
    "exceptional_adj ordinary_adj perverse_adj mixed_adj pure_adj weight_adj",
    "đặc biệt|thường|perverse|hỗn hợp|thuần|trọng")
DATA += block("Động từ nghĩ 35", "A2", "v",
    "pervert_v mix_v purify_v weight_v unweight_v tstructure_v",
    "perverse hóa|trộn|tinh khiết hóa|gắn trọng|bỏ trọng|gắn t-cấu trúc")
DATA += block("Nơi công 18", "A2", "n",
    "t_structure heart_n aisle_n coaisle_n truncation_n connective_cover",
    "t-cấu trúc|tim|cánh|đối cánh|cắt cụt|phủ liên thông")
DATA += block("Tính từ kết 20", "A2", "adj",
    "connective_adj coconnective_adj bounded_adj unbounded_adj left_complete_adj right_complete_adj",
    "liên thông|đối liên thông|bị chặn|không bị chặn|đầy trái|đầy phải")
DATA += block("Động từ cảm 29", "A2", "v",
    "truncate_v connectivize_v bound_v unbind_v complete complete_v",
    "cắt cụt|liên thông hóa|chặn|bỏ chặn|làm đầy|đầy đủ hóa")
DATA += block("Trường hợp 56", "A2", "n",
    "spectra_n ring_spectrum module_spectrum thom_spectrum sphere_spectrum eilenberg_maclane",
    "phổ|phổ vành|phổ mô-đun|phổ Thom|phổ cầu|phổ Eilenberg-MacLane")
DATA += block("Tính từ học 21", "A2", "adj",
    "connective coconnective bounded unbounded highly_structured e_infinity",
    "liên thông phổ|đối liên thông phổ|bị chặn phổ|không chặn phổ|cấu trúc cao|E-vô hạn")
DATA += block("Động từ nghĩ 36", "A2", "v",
    "spectrify_v infinite_loop_v deloop_v stabilize_v destabilize_v",
    "phổ hóa|vòng vô hạn|bỏ vòng|ổn định hóa|mất ổn định")
DATA += block("Nơi nghệ 17", "A2", "n",
    "infinite_loop_space classifying_space eilenberg_maclane_space thom_space moore_space",
    "không gian vòng vô hạn|không gian phân loại|không gian Eilenberg-MacLane|không gian Thom|không gian Moore")
DATA += block("Tính từ cảm 26", "A2", "adj",
    "looped delooped classified thomified mooreified",
    "đã vòng|đã bỏ vòng|đã phân loại|đã Thom|đã Moore")
DATA += block("Động từ nhóm 28", "A2", "v",
    "loop_v deloop deloop_v classify_v thomify_v mooreify_v",
    "vòng|bỏ vòng|gỡ vòng|phân loại|Thom hóa|Moore hóa")
DATA += block("Trường hợp 57", "A2", "n",
    "operad_n infinity_operad_n dendroidal_set_n forest_n tree_n",
    "operad|operad vô hạn|tập dendroidal|rừng|cây")
DATA += block("Tính từ nhóm 18", "A2", "adj",
    "operadic dendroidal_adj forested treelike_adj planar_adj",
    "mang tính operad|dendroidal|có rừng|giống cây|phẳng")
DATA += block("Động từ nghĩ 37", "A2", "v",
    "operadify_v dendroidalize_v forestify_v planarize_v",
    "operad hóa|dendroidal hóa|rừng hóa|phẳng hóa")
DATA += block("Nơi công 19", "A2", "n",
    "simplicial_set_n cubical_set_n globular_set_n theta_space_n",
    "tập simplicial|tập cubical|tập globular|không gian theta")
DATA += block("Tính từ kết 21", "A2", "adj",
    "simplicial cubical globular theta_adj",
    "simplicial|cubical|globular|theta")
DATA += block("Động từ cảm 30", "A2", "v",
    "simplicialize_v cubicalize_v globularize_v thetafy_v",
    "simplicial hóa|cubical hóa|globular hóa|theta hóa")
DATA += block("Trường hợp 58", "A2", "n",
    "quasicategory_n infinity_category_n model_category_n derivator_n",
    "tựa phạm trù|phạm trù vô hạn|phạm trù mô hình|derivator")
DATA += block("Tính từ học 22", "A2", "adj",
    "quasicategorical infinity_categorical model_categorical derivator_adj",
    "tựa phạm trù tính|vô hạn phạm trù|mô hình phạm trù|derivator tính")
DATA += block("Động từ nghĩ 38", "A2", "v",
    "quasicategorify_v infinity_categorify_v model_categorify_v derivatorify_v",
    "tựa phạm trù hóa|vô hạn phạm trù hóa|mô hình phạm trù hóa|derivator hóa")
DATA += block("Nơi nghệ 18", "A2", "n",
    "kan_complex_n quasi_category_n complete_segal_space_n segal_space_n",
    "phức Kan|tựa phạm trù|không gian Segal đầy|không gian Segal")
DATA += block("Tính từ cảm 27", "A2", "adj",
    "kan_adj quasicategorical_adj complete_segal_adj segal_adj",
    "Kan|tựa phạm trù|Segal đầy|Segal")
DATA += block("Động từ nhóm 29", "A2", "v",
    "kanify_v segalify_v complete_segalify_v",
    "Kan hóa|Segal hóa|Segal đầy hóa")
DATA += block("Trường hợp 59", "A2", "n",
    "horn_n filler_n inner_horn_n outer_horn_n",
    "sừng|phần điền|sừng trong|sừng ngoài")
DATA += block("Tính từ nhóm 19", "A2", "adj",
    "inner_adj outer_adj filler_adj horn_adj",
    "trong|ngoài|điền|sừng")
DATA += block("Động từ nghĩ 39", "A2", "v",
    "fill_v inner_fill_v outer_fill_v horn_fill_v",
    "điền|điền trong|điền ngoài|điền sừng")
DATA += block("Nơi công 20", "A2", "n",
    "anodyne_n trivial_fibration_n kan_fibration_n inner_fibration_n",
    "anodyne|phân thớ tầm thường|phân thớ Kan|phân thớ trong")
DATA += block("Tính từ kết 22", "A2", "adj",
    "anodyne trivial_fibrant kan_fibrant inner_fibrant",
    "anodyne tính|phân thớ tầm thường tính|Kan fibrant|trong fibrant")
DATA += block("Động từ cảm 31", "A2", "v",
    "anodize_v fibrate_v kan_fibrate_v inner_fibrate_v",
    "anodyne hóa|phân thớ hóa|Kan phân thớ|trong phân thớ")
DATA += block("Trường hợp 60", "A2", "n",
    "model_structure_n weak_equivalence_n fibration_n cofibration_n",
    "cấu trúc mô hình|tựa đẳng cấu yếu|phân thớ|đối phân thớ")
DATA += block("Tính từ học 23", "A2", "adj",
    "fibrant cofibrant weakly_equivalent_adj",
    "fibrant|cofibrant|tựa đẳng cấu yếu")
DATA += block("Động từ nghĩ 40", "A2", "v",
    "fibrant_replace_v cofibrant_replace_v localize_model_v",
    "thay fibrant|thay cofibrant|địa phương hóa mô hình")

Path(OUT).parent.mkdir(parents=True, exist_ok=True)
lines = ["# front\tpos\tback\tlevel\ttopic"]
for front, pos, back, level, topic in DATA:
    lines.append(f"{front}\t{pos}\t{back}\t{level}\t{topic}")
Path(OUT).write_text("\n".join(lines) + "\n", encoding="utf-8")
print("wrote", OUT, "rows", len(DATA))
if ERRORS:
    print("MISMATCHES", len(ERRORS))
    print("\n".join(ERRORS))
