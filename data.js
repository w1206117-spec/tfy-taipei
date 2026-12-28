// ===== 平常只需要改這個檔案 =====

const COMPANY = {
  name: '蒂芬妮男女傳國際娛樂',
  line: '@603jptbs',   // 官方 LINE ID
  instagram: '',       // 有值才會顯示，例如 'tiffany_taipei'
  taxId: '',           // 統一編號，有值才會顯示
  address: '',         // 公司地址，有值才會顯示
};

const MANAGER_FEE = 1000; // 經理檯費，每次訂位固定收取

/* 店家價格填法：把該店的 price: null 換成下面這種格式（數字為格式說明，不是任何店家的價格）
   price: {
     per10: 0,            // 檯費，每位公關每 10 分鐘
     red10: 0,            // 紅牌，每位每 10 分鐘；沒有就填 null
     room: [0, 0, 0],     // 包廂費：1 位、2 到 5 位、6 位以上
     waiter: 0,           // 少爺／服務人員費
     head: 0,             // 人頭費，每位客人
     service: 0,          // 服務費 %，沒有就填 0
     minHours: 2,         // 最低時數
     note: '酒水、檯面、麥套另計',
   }
*/
const VENUES = [
  { id: 1, name: '首席', area: '中山區', addr: '林森北路410號2樓', price: null },
  { id: 2, name: '特蘭斯', area: '中山區', addr: '長春路31號5樓', price: null },
  { id: 3, name: '威士登', area: '中山區', addr: '松江路152號B1', price: null },
  { id: 4, name: '新濠', area: '中山區', addr: '民生東路一段25號B1', price: null },
  { id: 5, name: '百達妃麗', area: '中山區', addr: '林森北路50號', price: null },
  { id: 6, name: '皇冠', area: '中山區', addr: '錦州街48號2樓', price: null },
  { id: 7, name: '皇家', area: '中山區', addr: '林森北路413號1樓', price: null },
  { id: 8, name: '龍昇', area: '中山區', addr: '錦州街46號3樓', price: null },
  { id: 9, name: '豪昇', area: '中山區', addr: '錦州街46號4樓', price: null },
  { id: 10, name: '金聰', area: '中山區', addr: '林森北路409號2樓', price: null },
  { id: 11, name: '大老闆', area: '中山區', addr: '長春路31號2樓', price: null },
  { id: 12, name: '香水', area: '中山區', addr: '民生東路一段25號2樓', price: null },
  { id: 13, name: '名亨', area: '中山區', addr: '松江路148號B1', price: null },
  { id: 14, name: '威晶', area: '大安區', addr: '忠孝東路四段197號2樓', price: null },
  { id: 15, name: '威斯汀', area: '大安區', addr: '忠孝東路四段107號10樓', price: null },
  { id: 16, name: '豪威', area: '大安區', addr: '忠孝東路四段197號7樓', price: null },
  { id: 17, name: '紫藤', area: '大安區', addr: '忠孝東路四段209號3樓', price: null },
  { id: 18, name: '豪威', area: '大安區', addr: '忠孝東路四段201號7樓', price: null },
  { id: 19, name: 'Focus', area: '大安區', addr: '忠孝東路四段197號11樓', price: null },
  { id: 20, name: '香閣里拉', area: '大安區', addr: '忠孝東路四段270號B1', price: null },
  { id: 21, name: '世盟', area: '大安區', addr: '忠孝東路三段305號11樓', price: null },
  { id: 22, name: '名享', area: '大安區', addr: '忠孝東路三段305號12樓', price: null },
  { id: 23, name: '101', area: '松山區', addr: '基隆路一段8號', price: null },
  { id: 24, name: '金典', area: '松山區', addr: '復興北路167號B1', price: null },
  { id: 25, name: '金荷', area: '松山區', addr: '復興北路99號5樓', price: null },
];
