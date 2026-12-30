// lai lam phloen (ลายลำเพลิน) phin score, 7 parts
// transcribed from the YouTube playlist "สอนดีดพิณลายลำเพลินพร้อมโน้ต" (channel Sainaen Studio, สายแนน สตูดิโอ)
// from the full score shown about 1 minute into each video, transcribed from screenshots on 2026-12-21.
// marks: ' = octave up (ํ), , = octave down (ฺ), ( ) = the arc under notes in the score.
// copied as written; doubtful spots are marked with a ? comment.

export const LAM_PHLOEN = {
  // part 1 "เปิดผ้าม่านกั้ง" (opening): free rhythm with no beats in the score; kept for reference, not turned into a pattern
  p1_rubato: [
    "ลลม ม (ซล) (ซม)",
    "(ซม) มล ด'ร' ลด'~~~ร'ล ด'ล ด'ล ด'ล ด'ล ล~~~",
    "ม'ร' (ด'ร') ลด' ลซม",
    "ซ มซมซ มซ~~~~~~ รม (ดล-) (ดล-) (ดล-) ด~~~",
    "ม ซมด' ลซม",
    "ซ มซมซ มซ~~~~~~ ร (มซ) (ดร)~~~",
    "ด รด รด รด~~~ ล-~~~",
  ],
  // part 2 "หัวลำเพลิน"
  p2: [
    "____ _ล_ล _ลทล ซฟ",          // ? the last beat has only 2 notes
    "_ฟมร _ม_ฟ มฟลฟ _มรร __ล_",
    "____ _ล_ล _ลร'ท _ล_ฟ",
    "_ฟมร _ม_ฟ มฟลท- รฟรม",
  ],
  // part 3 (the video says lines 7 and 8 change ลล to ทท when teaching)
  p3: [
    "_ล-_ม _ดรม ลซมร มดรม",
    "_ล-_ม _ดรม ลซมร ดล-ซ-ล-",
    "__ร(ล-ด) _ล-ซ-ล- _ร(ล-ด)ล- ซ-ล-ดล-",
    "__ร(ล-ด) _ล-ซ-ล- ดรมร ดล-ซ-ล-",
    "___ด ล-ดรม ลซมร ดล-ซ-ล-",
    "___ด ท-ดรม ซลทซ ลทซล",
    "___(ทร') _ท_ท _ม'(ทร')ซ ลทซล",
    "___(ทร') _ท_ท _ม'(ทร')ท ลทซล",
    "___ล _ซมล ทซทล ซมซล",
    "___ล _ซมล ทซทล ซมรม",
    "_ซมร ดท-ดร มดมร ดล-ซ-ล-",
    "__ม'_ _ม'_ม' ซ'ม'ร'ด' _ท_ล _ซ_ล _ร'_ม _ซ_ล",   // ? unclear whether the first ซ is an octave up
  ],
  // part 4 "เดินกลอน โอ๋ยหนอนาง"
  p4: [
    "___ล ___ม(ซล) ____ ร'ด'(ร'ม')",
    "___ซ' ร'ม'ด' ร'ด'ร'ม' ด'ร'ด'ล",   // ? beat 2 has only 3 notes
    "ร'ลด'ล ร'ลด'ซ _ดรด รม(ซล)",
    "___ม _ซลล _ซมล _ลด'ล",
    "ด'ร'ด'ล ด'ซลม _มรด รมลซ",
  ],
  // part 5
  p5: [
    "___ซ ลทซล _ฟลท- รฟรม",
    "___ร' _ลทล _ฟมท- รฟรม",
    "ฟลฟล ทลฟท- มฟมด' _ร_ม _ซล_",
    "_ล_ล _ซมล _ร'_ล _ร'(ด'ล)_",
    "_ม(ด'ร') _ร'ม'ร' _ร'ม'ล",
    "ด'ร'ลด' ลซม ลซมด รมลซ",          // ? beat 2 has only 3 notes
  ],
  // part 6 "ออกทางสุดสะแนน"
  p6: [
    "____ _ล_ล ทฟลฟ _มรร __ร_",
    "____ _ล_ล ทฟลฟ _มรร",
    "_รลฟ _ล_ร _ม_ฟ มฟลฟ",
    "____ _ซ_ซ ลซลฟ _ซ_ล _ทล_",
    "_ซ_ซ ลฟมฟ _ซ_ล",                  // ? the score says "-ซ ล", probably missing a -
    "ร'ร'ทล ทลมฟ",
    "มฟลฟ มท-มร",
  ],
  // part 7
  p7: [
    "____ มลฟ มลฟ มลฟ",                // 3 notes per beat = triplets
    "_ล_(ฟล) _ฟมฟ มรมฟ มท-มร",
    "____ _ล_ล _ฟล(ทร') _ล_ล",
    "____ _ร'_ร' ทร'ม'ร' _ท_ล",
    "_ลมร _ล_ฟ มฟลฟ มท-มร",
  ],
};

// join a part (several lines) into one line for thaiPattern()
export const section = (name) => LAM_PHLOEN[name].join(' ');
