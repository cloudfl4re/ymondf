const translations = {
  "zh-CN": {
    language: "语言", title: "移交回执", photo: "井口记录", origin: "来源", redacted: "已涂去",
    receiver: "接收方", world: "本世界", heading: "核对传输凭据",
    help: "按档案第九页的顺序抄入五段凭据，每段三个字符。也可直接粘贴整串。",
    parts: ["月相", "守门者", "报信者", "命名者", "无风"],
    submit: "核对并领取回执", clear: "清空", accepted: "已建立通道", next: "续件移交单",
    pending: "待回填", contents: "清单", item: "一件，原件",
    record: "原记录已更正。上一份移交单的接收方，现列为来源。",
    print: "打印回执", back: "重新抄录", foot: "仅在本机核对，不留存凭据。",
    length: "第 {n} 段须填三个字符。", wrong: "第 {n} 段与记录不符，请核对后重填。",
    invalid: "第 {n} 段有误。仅用字母和数字，排除 0、O、1、I、L。", format: "请粘贴五段各三个字符的凭据，或分段填写。"
  },
  "zh-TW": {
    language: "語言", title: "移交回執", photo: "井口紀錄", origin: "來源", redacted: "已塗去",
    receiver: "接收方", world: "本世界", heading: "核對傳輸憑證",
    help: "依檔案第九頁的順序填入五段憑據，每段三個字元。也可直接貼上整串。",
    parts: ["月相", "守門者", "報信者", "命名者", "無風"],
    submit: "核對並領取回執", clear: "清空", accepted: "已建立通道", next: "續件移交單",
    pending: "待回填", contents: "清單", item: "一件，原件",
    record: "原紀錄已更正。上一份移交單的接收方，現列為來源。",
    print: "列印回執", back: "重新填寫", foot: "僅在本機核對，不留存憑據。",
    length: "第 {n} 段須填三個字元。", wrong: "第 {n} 段與紀錄不符，請核對後重填。",
    invalid: "第 {n} 段有誤。請使用英數字，排除 0、O、1、I、L。", format: "請貼上五段各三個字元的憑據，或分段填寫。"
  },
  "zh-HK": {
    language: "語言", title: "移交回條", photo: "井口記錄", origin: "來源", redacted: "已塗去",
    receiver: "接收方", world: "本世界", heading: "核對傳輸憑據",
    help: "按檔案第九頁的次序填入五段憑據，每段三個字元。亦可直接貼上整串。",
    parts: ["月相", "守門者", "報信者", "命名者", "無風"],
    submit: "核對並領取回條", clear: "清除", accepted: "已建立通道", next: "續件移交單",
    pending: "待填寫", contents: "清單", item: "一件，正本",
    record: "原記錄已更正。上一份移交單的接收方，現列作來源。",
    print: "列印回條", back: "重新填寫", foot: "只在本機核對，不會儲存憑據。",
    length: "第 {n} 段須填三個字元。", wrong: "第 {n} 段與記錄不符，請核對後重填。",
    invalid: "第 {n} 段有誤。請輸入英文字母和數字，排除 0、O、1、I、L。", format: "請貼上五段各三個字元的憑據，或分段填寫。"
  },
  en: {
    language: "Language", title: "Transfer receipt", photo: "Wellhead", origin: "Source", redacted: "Redacted",
    receiver: "Recipient", world: "This world", heading: "Verify the transfer",
    help: "Copy the five groups from page 9 in order, three characters each. You can also paste the entire code.",
    parts: ["Moon", "Gatekeeper", "Herald", "Namer", "Windless"],
    submit: "Verify and issue receipt", clear: "Clear", accepted: "Channel established", next: "Next transfer",
    pending: "Unassigned", contents: "Contents", item: "One original",
    record: "Record amended. The previous recipient is now listed as the source.",
    print: "Print receipt", back: "Start over", foot: "Checked on this device. No code is saved.",
    length: "Enter three characters in group {n}.", wrong: "Group {n} does not match. Check it against page 9.",
    invalid: "Use only letters and digits in group {n}, excluding 0, O, 1, I and L.", format: "Paste five groups of three characters or fill in one group at a time."
  },
  ja: {
    language: "言語", title: "引き渡し受領書", photo: "井戸の記録", origin: "送付元", redacted: "抹消済み",
    receiver: "受取先", world: "この世界", heading: "転送符号の照合",
    help: "資料の9ページ目から、3文字ずつ5組を順に転記してください。まとめて貼り付けることもできます。",
    parts: ["月相", "門番", "伝令", "名付け親", "無風"],
    submit: "照合して受領書を発行", clear: "消去", accepted: "通路が開通しました", next: "次の引き渡し記録",
    pending: "未記入", contents: "内訳", item: "原本 1点",
    record: "記録訂正。前回の受取先を、今回の送付元として登録。",
    print: "受領書を印刷", back: "再入力", foot: "この端末内で照合します。入力内容は保存されません。",
    length: "{n}組目は3文字で入力してください。", wrong: "{n}組目が一致しません。9ページ目を確認してください。",
    invalid: "{n}組目には 0、O、1、I、L 以外の英数字を使ってください。", format: "3文字ずつ5組を貼り付けるか、1組ずつ入力してください。"
  },
  ko: {
    language: "언어", title: "인계 확인서", photo: "우물 입구 기록", origin: "출처", redacted: "말소됨",
    receiver: "수령처", world: "이 세계", heading: "전송 코드 대조",
    help: "기록 9쪽의 다섯 묶음을 순서대로 세 글자씩 입력하세요. 전체를 한 번에 붙여넣어도 됩니다.",
    parts: ["월상", "문지기", "전령", "이름을 짓는 자", "무풍"],
    submit: "대조 후 확인서 발급", clear: "지우기", accepted: "통로가 연결되었습니다", next: "다음 인계 기록",
    pending: "미기입", contents: "내역", item: "원본 한 건",
    record: "기록 정정. 직전 인계서의 수령처를 이번 문서의 출처로 기재함.",
    print: "확인서 인쇄", back: "다시 입력", foot: "이 기기에서만 대조하며 입력 내용은 저장하지 않습니다.",
    length: "{n}번째 묶음에 세 글자를 입력하세요.", wrong: "{n}번째 묶음이 일치하지 않습니다. 9쪽을 확인하세요.",
    invalid: "{n}번째 묶음에는 0, O, 1, I, L을 제외한 영문자와 숫자만 입력하세요.", format: "세 글자씩 다섯 묶음을 붙여넣거나 한 묶음씩 입력하세요."
  }
};
