#!/usr/bin/env python3
"""Emit compact learner TSV: 20 words per topic."""
from pathlib import Path

OUT = Path(__file__).parent / "vocab" / "02-compact.tsv"


def block(topic: str, level: str, pos: str, en: str, vi: str):
    words = en.split()
    meanings = vi.split("|")
    if len(words) != len(meanings):
        raise SystemExit(f"{topic}: {len(words)} words / {len(meanings)} meanings")
    if len(words) == 0:
        raise SystemExit(f"{topic}: empty")
    rows = []
    for word, meaning in zip(words, meanings):
        rows.append((word.replace("_", " "), pos, meaning.strip(), level, topic))
    return rows


DATA: list[tuple[str, str, str, str, str]] = []

DATA += block("Thành phố", "A1", "n",
    "shop store bank hospital hotel restaurant park bridge river city town village farm factory office church museum cinema theater zoo",
    "cửa hàng|cửa tiệm lớn|ngân hàng|bệnh viện|khách sạn|nhà hàng|công viên|cây cầu|dòng sông|thành phố|thị trấn|làng|nông trại|nhà máy|văn phòng|nhà thờ|bảo tàng|rạp chiếu phim|nhà hát|sở thú")
DATA += block("Giao thông", "A1", "n",
    "car bike train plane boat truck road traffic light driver passenger ticket journey trip path highway garage parking engine fuel",
    "ô tô|xe đạp|tàu hỏa|máy bay|thuyền|xe tải|đường|giao thông|đèn giao thông|tài xế|hành khách|vé|hành trình|chuyến đi|lối đi|đường cao tốc|nhà để xe|chỗ đỗ xe|động cơ|nhiên liệu")
DATA += block("Thời tiết", "A1", "n",
    "sun rain wind cloud snow storm heat cold ice fog thunder lightning sky air temperature climate flood drought season weather",
    "mặt trời|mưa|gió|mây|tuyết|bão|nóng|lạnh|băng|sương mù|sấm|chớp|bầu trời|không khí|nhiệt độ|khí hậu|lũ|hạn hán|mùa|thời tiết")
DATA += block("Thiên nhiên", "A1", "n",
    "tree flower grass mountain hill forest sea lake beach island rock sand field plant leaf branch root stone earth nature",
    "cây|hoa|cỏ|núi|đồi|rừng|biển|hồ|bãi biển|hòn đảo|đá|cát|cánh đồng|cây trồng|lá|cành|rễ|hòn đá|đất|thiên nhiên")
DATA += block("Động vật", "A1", "n",
    "dog cat bird horse cow pig sheep chicken_animal fish_animal mouse snake lion tiger elephant monkey bear whale dolphin insect animal",
    "chó|mèo|chim|ngựa|bò|lợn|cừu|gà|cá|chuột|rắn|sư tử|hổ|voi|khỉ|gấu|cá voi|cá heo|côn trùng|động vật")
DATA += block("Màu sắc", "A1", "adj",
    "red blue green yellow black white brown pink orange gray purple gold silver dark light bright pale colorful dull shiny",
    "đỏ|xanh dương|xanh lá|vàng|đen|trắng|nâu|hồng|cam|xám|tím|vàng kim|bạc|tối|sáng|rực|nhạt|sặc sỡ|xỉn|bóng")
DATA += block("Số đếm", "A1", "n",
    "one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen twenty thirty forty fifty hundred",
    "một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười|mười một|mười hai|mười ba|mười bốn|mười lăm|hai mươi|ba mươi|bốn mươi|năm mươi|một trăm")
DATA += block("Thời gian thêm", "A1", "n",
    "second day date birthday calendar clock watch_time afternoon midnight noon dawn dusk holiday vacation appointment deadline schedule",
    "giây|ngày|ngày tháng|sinh nhật|lịch|đồng hồ|đồng hồ đeo tay|buổi chiều|nửa đêm|buổi trưa|bình minh|chạng vạng|ngày lễ|kỳ nghỉ|cuộc hẹn|hạn chót|lịch trình")
DATA += block("Gia đình thêm", "A1", "n",
    "neighbor guest host owner stranger adult teenager youth couple marriage wedding birthday_party relative guest_house roommate partner teammate classmate colleague boss",
    "hàng xóm|khách|chủ nhà|chủ sở hữu|người lạ|người lớn|thiếu niên|thanh niên|cặp đôi|hôn nhân|đám cưới|tiệc sinh nhật|họ hàng|nhà khách|bạn cùng phòng|đối tác|đồng đội|bạn cùng lớp|đồng nghiệp|sếp")
DATA += block("Thức ăn thêm", "A1", "n",
    "apple banana orange_fruit grape mango lemon salt sugar oil egg butter cheese soup salad cake cookie chocolate ice_cream juice snack",
    "táo|chuối|cam|nho|xoài|chanh|muối|đường|dầu|trứng|bơ|phô mai|súp|salad|bánh ngọt|bánh quy|sô cô la|kem|nước ép|đồ ăn vặt")

DATA += block("Động từ hàng ngày 1", "A1", "v",
    "go come see look watch listen talk speak read write open close give take put get make do use help",
    "đi|đến|nhìn thấy|nhìn|xem|lắng nghe|nói chuyện|nói|đọc|viết|mở|đóng|đưa|lấy|đặt|nhận được|làm ra|làm|dùng|giúp")
DATA += block("Động từ hàng ngày 2", "A1", "v",
    "start finish begin end wait stay live move run jump swim cook clean wash buy sell pay cost choose decide",
    "bắt đầu|kết thúc|khởi đầu|chấm dứt|đợi|ở lại|sống|di chuyển|chạy|nhảy|bơi|nấu|dọn|rửa|mua|bán|trả tiền|có giá|chọn|quyết định")
DATA += block("Động từ hàng ngày 3", "A1", "v",
    "need want like love hate prefer enjoy remember forget learn teach study practice try find lose keep hold carry send",
    "cần|muốn|thích|yêu|ghét|thích hơn|thưởng thức|nhớ|quên|học|dạy|học tập|luyện|thử|tìm|làm mất|giữ|cầm|mang|gửi")
DATA += block("Động từ hàng ngày 4", "A2", "v",
    "think know understand believe hope wish feel seem become change grow happen continue stop_verb allow refuse agree disagree promise warn",
    "nghĩ|biết|hiểu|tin|hy vọng|ước|cảm thấy|có vẻ|trở thành|thay đổi|lớn lên|xảy ra|tiếp tục|dừng|cho phép|từ chối|đồng ý|không đồng ý|hứa|cảnh báo")
DATA += block("Động từ hàng ngày 5", "A2", "v",
    "ask tell answer_verb call invite visit meet join leave arrive return enter exit follow lead build break_verb fix repair",
    "hỏi|kể|trả lời|gọi|mời|thăm|gặp|tham gia|rời|đến nơi|trở về|đi vào|đi ra|theo|dẫn|xây|làm vỡ|sửa|sửa chữa")
DATA += block("Động từ hàng ngày 6", "A2", "v",
    "cut hit push pull throw catch kick climb fall sit stand lie_verb sleep_verb wake rest work_verb play sing dance draw",
    "cắt|đánh|đẩy|kéo|ném|bắt|đá|leo|ngã|ngồi|đứng|nằm|ngủ|thức|nghỉ|làm việc|chơi|hát|nhảy|vẽ")
DATA += block("Động từ hàng ngày 7", "A2", "v",
    "count measure weigh check test_verb compare share save spend borrow lend owe rent book_verb order cancel delay miss avoid",
    "đếm|đo|cân|kiểm tra|thử nghiệm|so sánh|chia sẻ|tiết kiệm|tiêu|mượn|cho mượn|nợ|thuê|đặt chỗ|gọi món|hủy|hoãn|nhỡ|tránh")
DATA += block("Động từ hàng ngày 8", "A2", "v",
    "explain describe discuss argue complain suggest offer accept_verb refuse_verb forgive thank apologize introduce recommend report announce",
    "giải thích|mô tả|thảo luận|tranh cãi|phàn nàn|đề nghị|đưa ra|chấp nhận|từ chối|tha thứ|cảm ơn|xin lỗi|giới thiệu|gợi ý|báo cáo|công bố")
DATA += block("Động từ hàng ngày 9", "A2", "v",
    "create invent discover explore design plan prepare organize manage control protect destroy damage improve develop reduce increase produce provide require",
    "tạo|phát minh|khám phá|thám hiểm|thiết kế|lên kế hoạch|chuẩn bị|tổ chức|quản lý|kiểm soát|bảo vệ|phá hủy|làm hỏng|cải thiện|phát triển|giảm|tăng|sản xuất|cung cấp|đòi hỏi")
DATA += block("Động từ hàng ngày 10", "A2", "v",
    "connect divide multiply add subtract calculate solve prove guess imagine notice focus concentrate depend belong include exclude replace remove remain",
    "kết nối|chia|nhân|cộng|trừ|tính|giải|chứng minh|đoán|tưởng tượng|để ý|tập trung|chú tâm|phụ thuộc|thuộc về|bao gồm|loại trừ|thay thế|gỡ bỏ|còn lại")

DATA += block("Tính từ thường 1", "A1", "adj",
    "big small long short tall high low fast slow hot cold warm cool old young good bad nice beautiful ugly",
    "lớn|nhỏ|dài|ngắn|cao|cao (vật)|thấp|nhanh|chậm|nóng|lạnh|ấm|mát|cũ|trẻ|tốt|xấu|dễ chịu|đẹp|xấu xí")
DATA += block("Tính từ thường 2", "A1", "adj",
    "easy hard strong rich poor clean dirty full empty heavy loud busy ready late early cheap expensive special normal common",
    "dễ|khó|mạnh|giàu|nghèo|sạch|bẩn|đầy|trống|nặng|ồn|bận|sẵn sàng|trễ|sớm|rẻ|đắt|đặc biệt|bình thường|phổ biến")
DATA += block("Tính từ thường 3", "A2", "adj",
    "important useful possible impossible true false wrong safe dangerous rare simple complex modern ancient similar different equal extra extra_adj basic",
    "quan trọng|hữu ích|có thể|không thể|đúng thật|sai|sai lệch|an toàn|nguy hiểm|hiếm|đơn giản|phức tạp|hiện đại|cổ|giống|khác|bằng nhau|thêm|bổ sung|cơ bản")
DATA += block("Tính từ thường 4", "A2", "adj",
    "sick healthy lucky unlucky friendly honest serious funny clever stupid careful careless patient_adj impatient generous selfish lazy active quiet_adj noisy",
    "ốm|khỏe|may|rủi|thân thiện|thành thật|nghiêm túc|hài hước|thông minh|ngốc|cẩn thận|bất cẩn|kiên nhẫn|nóng vội|hào phóng|ích kỷ|lười|năng động|yên ắng|ồn ào")
DATA += block("Trạng từ", "A1", "adv",
    "very really enough almost always usually often sometimes never already still yet just soon well badly quickly slowly carefully clearly",
    "rất|thật sự|đủ|gần như|luôn|thường|thường xuyên|thỉnh thoảng|không bao giờ|đã rồi|vẫn|chưa|vừa|sớm|tốt|tệ|nhanh|chậm|cẩn thận|rõ ràng")
DATA += block("Giới từ", "A1", "prep",
    "in on at from with without about under over between among into onto across through during after before against beside",
    "trong|trên|tại|từ|với|không có|về|dưới|phía trên|giữa hai|giữa nhiều|vào trong|lên trên|băng qua|xuyên|trong lúc|sau|trước|chống lại|bên cạnh")
DATA += block("Đại từ", "A1", "pron",
    "he she we they me him her us them these those mine yours hers ours theirs myself yourself himself herself itself",
    "anh ấy|cô ấy|chúng tôi|họ|tôi (tân ngữ)|anh ấy (tân ngữ)|cô ấy (tân ngữ)|chúng tôi (tân ngữ)|họ (tân ngữ)|những cái này|những cái kia|của tôi|của bạn|của cô ấy|của chúng tôi|của họ|chính tôi|chính bạn|chính anh ấy|chính cô ấy|chính nó")
DATA += block("Nối câu", "A2", "conj",
    "and but so because if when while although however therefore unless until since whether though whereas moreover otherwise meanwhile once",
    "và|nhưng|vì vậy|bởi vì|nếu|khi|trong khi|mặc dù|tuy nhiên|do đó|trừ khi|cho đến khi|vì từ khi|liệu|dù|trong khi đó|hơn nữa|nếu không|đồng thời|một khi")
DATA += block("Công việc", "A1", "n",
    "job worker doctor nurse farmer singer actor artist writer engineer scientist police soldier sailor pilot chef waiter baker tailor carpenter",
    "công việc|công nhân|bác sĩ|y tá|nông dân|ca sĩ|diễn viên|họa sĩ|nhà văn|kỹ sư|nhà khoa học|cảnh sát|lính|thủy thủ|phi công|bếp trưởng|bồi bàn|thợ làm bánh|thợ may|thợ mộc")
DATA += block("Tiền bạc", "A2", "n",
    "money cash coin salary wage tax account credit debt loan profit loss budget fee charge rent_n income expense savings investment bargain",
    "tiền|tiền mặt|đồng xu|lương|tiền công|thuế|tài khoản|tín dụng|nợ|khoản vay|lợi nhuận|lỗ|ngân sách|phí|khoản thu|tiền thuê|thu nhập|chi phí|tiền tiết kiệm|đầu tư|món hời")
DATA += block("Mua sắm", "A1", "n",
    "customer seller discount receipt size quality brand fashion queue cart trolley mall supermarket aisle_shop counter scale_n label package wrapper bargain_n",
    "khách hàng|người bán|giảm giá|hóa đơn|kích cỡ|chất lượng|thương hiệu|thời trang|hàng đợi|xe đẩy|xe đẩy lớn|trung tâm thương mại|siêu thị|lối đi cửa hàng|quầy|cân|nhãn|gói|giấy gói|món hời")
DATA += block("Sức khỏe", "A1", "n",
    "health medicine pill pain fever cough headache toothache accident ambulance clinic wound virus infection treatment surgery recovery fitness diet exercise",
    "sức khỏe|thuốc|viên thuốc|cơn đau|sốt|ho|đau đầu|đau răng|tai nạn|xe cấp cứu|phòng khám|vết thương|vi-rút|nhiễm trùng|điều trị|phẫu thuật|hồi phục|thể lực|chế độ ăn|tập luyện")
DATA += block("Thể thao", "A1", "n",
    "sport football soccer tennis basketball volleyball swimming cycling golf team player coach game match score win loss medal stadium gym",
    "thể thao|bóng đá|bóng đá (soccer)|quần vợt|bóng rổ|bóng chuyền|bơi lội|đạp xe|golf|đội|cầu thủ|huấn luyện viên|trò chơi|trận đấu|tỷ số|thắng|thua|huy chương|sân vận động|phòng gym")
DATA += block("Nghệ thuật", "A1", "n",
    "music song band concert piano guitar drum violin radio headphone sound voice film movie photo camera painting sculpture poem novel",
    "âm nhạc|bài hát|ban nhạc|buổi hòa nhạc|đàn piano|đàn guitar|trống|vĩ cầm|đài radio|tai nghe|âm thanh|giọng|phim|phim điện ảnh|ảnh|máy ảnh|bức vẽ|tác phẩm điêu khắc|bài thơ|tiểu thuyết")
DATA += block("Công nghệ", "A2", "n",
    "computer phone internet email website password screen keyboard file folder message video battery charger network software app device_n screen_n data code",
    "máy tính|điện thoại|internet|thư điện tử|trang web|mật khẩu|màn hình|bàn phím|tệp|thư mục|tin nhắn|video|pin|bộ sạc|mạng|phần mềm|ứng dụng|thiết bị|màn hình máy|dữ liệu|mã")
DATA += block("Du lịch", "A1", "n",
    "travel tourist passport visa suitcase luggage souvenir adventure camp tent hostel resort cruise border customs luggage_n backpack flashlight compass",
    "du lịch|khách du lịch|hộ chiếu|thị thực|vali|hành lý|quà lưu niệm|chuyến mạo hiểm|cắm trại|lều|nhà nghỉ|khu nghỉ|du thuyền|biên giới|hải quan|hành lý xách|ba lô|đèn pin|la bàn")
DATA += block("Thiên nhiên thêm", "A2", "n",
    "ocean tide coral jungle valley waterfall cave volcano earthquake planet star space universe environment pollution energy climate_n wildlife habitat ecosystem",
    "đại dương|thủy triều|san hô|rừng rậm|thung lũng|thác nước|hang|núi lửa|động đất|hành tinh|ngôi sao|không gian|vũ trụ|môi trường|ô nhiễm|năng lượng|khí hậu|động vật hoang dã|môi trường sống|hệ sinh thái")
DATA += block("Vật liệu", "A2", "n",
    "metal plastic glass leather rubber iron copper wool cotton silk cement brick concrete clay chalk wax powder liquid gas solid",
    "kim loại|nhựa|thủy tinh|da thuộc|cao su|sắt|đồng|len|bông|lụa|xi măng|gạch|bê tông|đất sét|phấn|sáp|bột|chất lỏng|khí|chất rắn")
DATA += block("Hình dạng", "A1", "n",
    "shape circle square triangle rectangle line corner side top bottom middle edge surface height width length depth volume area distance",
    "hình dạng|hình tròn|hình vuông|hình tam giác|hình chữ nhật|đường kẻ|góc|cạnh|đỉnh|đáy|giữa|mép|bề mặt|chiều cao|chiều rộng|chiều dài|chiều sâu|thể tích|diện tích|khoảng cách")
DATA += block("Xã hội", "A2", "n",
    "person community society culture language nation country government law rule duty vote election leader citizen public private peace_n war",
    "con người|cộng đồng|xã hội|văn hóa|ngôn ngữ|dân tộc|đất nước|chính phủ|luật|quy tắc|bổn phận|phiếu bầu|cuộc bầu cử|lãnh đạo|công dân|công cộng|riêng tư|hòa bình|chiến tranh")
DATA += block("Ý tưởng", "A2", "n",
    "idea thought opinion reason cause result problem solution fact truth knowledge skill talent experience memory attention purpose method system theory",
    "ý tưởng|suy nghĩ|ý kiến|lý do|nguyên nhân|kết quả|vấn đề|giải pháp|sự thật nhỏ|sự thật|kiến thức|kỹ năng|tài năng|kinh nghiệm|trí nhớ|sự chú ý|mục đích|phương pháp|hệ thống|lý thuyết")
DATA += block("Định lượng", "A1", "n",
    "thing stuff piece bit part group set bunch list number amount total half quarter majority minority none both pair_n dozen",
    "thứ|đồ đạc|mảnh|chút|phần|nhóm|bộ|bó|danh sách|con số|lượng|tổng|một nửa|một phần tư|đa số|thiểu số|không có|cả hai|một đôi|một tá")
DATA += block("Hướng vị trí", "A1", "n",
    "place position location direction north south east west inside outside upstairs downstairs center nearby opposite around above below beyond",
    "nơi|vị trí|địa điểm|hướng|bắc|nam|đông|tây|bên trong|bên ngoài|tầng trên|tầng dưới|trung tâm|gần đó|đối diện|xung quanh|phía trên|phía dưới|phía xa hơn")
DATA += block("Thời tiết tính từ", "A1", "adj",
    "sunny rainy windy cloudy snowy stormy foggy humid dry wet icy freezing boiling mild clear dull bright dark fresh",
    "nắng|mưa|nhiều gió|nhiều mây|có tuyết|có bão|sương mù|ẩm|khô|ướt|đóng băng|lạnh cóng|nóng sôi|ôn hòa|trong|ảm đạm|sáng sủa|tối|tươi")
DATA += block("Nấu ăn", "A2", "v",
    "boil fry bake roast grill steam mix stir slice chop peel taste smell serve heat freeze melt burn toast blend",
    "luộc|chiên|nướng lò|quay|nướng vỉ|hấp|trộn|khuấy|thái|băm|gọt|nếm|ngửi|dọn ra|làm nóng|đông đá|làm tan|đốt cháy|nướng bánh mì|xay")
DATA += block("Nhà thêm", "A2", "n",
    "apartment flat building stairs elevator balcony attic basement fence gate yard porch chimney pipe tap sink toilet shower fridge oven",
    "căn hộ|căn hộ (Anh)|tòa nhà|cầu thang|thang máy|ban công|gác mái|tầng hầm|hàng rào|cổng|sân|hiên|ống khói|ống nước|vòi|bồn rửa|bồn cầu|vòi sen|tủ lạnh|lò nướng")
DATA += block("Trường thêm", "A2", "n",
    "university college campus degree subject math science geography literature term semester graduate project research essay report_n lecture seminar tuition",
    "đại học|cao đẳng|khuôn viên|bằng cấp|môn học|toán|khoa học|địa lý|văn học|học kỳ|học kỳ (Mỹ)|tốt nghiệp|dự án|nghiên cứu|bài luận|báo cáo|bài giảng|hội thảo|học phí")
DATA += block("Cảm xúc danh từ", "A2", "n",
    "fear joy anger surprise worry stress pleasure dream desire confidence courage shame guilt regret relief pride envy pity trust",
    "nỗi sợ|niềm vui|cơn giận|sự ngạc nhiên|nỗi lo|căng thẳng|niềm thích|giấc mơ|khao khát|sự tự tin|lòng dũng cảm|xấu hổ|tội lỗi|hối tiếc|nhẹ nhõm|lòng tự hào|ghen tị|lòng thương|lòng tin")

Path(OUT).parent.mkdir(parents=True, exist_ok=True)
lines = ["# front\tpos\tback\tlevel\ttopic"]
for front, pos, back, level, topic in DATA:
    lines.append(f"{front}\t{pos}\t{back}\t{level}\t{topic}")
Path(OUT).write_text("\n".join(lines) + "\n", encoding="utf-8")
print("wrote", OUT, "rows", len(DATA))
