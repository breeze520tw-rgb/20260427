let capture;
let handPose;
let hands = [];
let bubbles = []; // 儲存所有水泡的陣列

function setup() {
  createCanvas(windowWidth, windowHeight);
  capture = createCapture(VIDEO);
  capture.hide(); // 隱藏預設的影片元件，我們要在畫布上畫出它
  handPose = ml5.handPose(capture); // 初始化 handPose 模型
  handPose.detectStart(capture, results => { hands = results; }); // 開始偵測並更新結果
}

function draw() {
  background('#e7c6ff');

  let w = windowWidth * 0.5;
  let h = windowHeight * 0.5;
  let x = (windowWidth - w) / 2;
  let y = (windowHeight - h) / 2;

  image(capture, x, y, w, h);

  // 在畫面中間顯示文字
  fill(0); // 文字顏色設為黑色
  noStroke();
  textSize(32);
  textAlign(CENTER, CENTER);
  text("414OOO183王O崴", windowWidth / 2, windowHeight / 2);

  // 繪製手指連線
  if (hands.length > 0 && capture.width > 0) {
    // 指尖編號列表，用來產生水泡
    let tipIndices = [4, 8, 12, 16, 20];

    // 定義每一根手指的編號群組
    let fingerGroups = [
      [0, 1, 2, 3, 4],    // 拇指與手腕
      [5, 6, 7, 8],       // 食指
      [9, 10, 11, 12],    // 中指
      [13, 14, 15, 16],   // 無名指
      [17, 18, 19, 20]    // 小指
    ];

    stroke(0, 255, 0); // 設定線條顏色（綠色）
    strokeWeight(3);   // 設定線條粗細

    for (let hand of hands) {
      for (let group of fingerGroups) {
        for (let i = 0; i < group.length - 1; i++) {
          let p1 = hand.keypoints[group[i]];
          let p2 = hand.keypoints[group[i + 1]];

          // 將原始影像座標對應到畫布上的縮放座標
          let x1 = map(p1.x, 0, capture.width, x, x + w);
          let y1 = map(p1.y, 0, capture.height, y, y + h);
          let x2 = map(p2.x, 0, capture.width, x, x + w);
          let y2 = map(p2.y, 0, capture.height, y, y + h);

          line(x1, y1, x2, y2);
        }
      }

      // 繪製小圓圈並在指尖產生水泡
      for (let i = 0; i < hand.keypoints.length; i++) {
        let kp = hand.keypoints[i];
        let kpx = map(kp.x, 0, capture.width, x, x + w);
        let kpy = map(kp.y, 0, capture.height, y, y + h);

        fill(255, 255, 0); // 關鍵點圓圈顏色（黃色）
        noStroke();
        circle(kpx, kpy, 8);

        // 如果是指定的指尖編號，則產生水泡
        if (tipIndices.includes(i)) {
          bubbles.push(new Bubble(kpx, kpy));
        }
      }
    }
  }

  // 更新與繪製水泡
  for (let i = bubbles.length - 1; i >= 0; i--) {
    bubbles[i].update();
    bubbles[i].display();
    if (bubbles[i].isFinished()) {
      bubbles.splice(i, 1); // 移除已經破掉（消失）的水泡
    }
  }
}

// 水泡類別
class Bubble {
  constructor(x, y) {
    this.x = x + random(-5, 5); // 增加一點隨機位移
    this.y = y;
    this.r = random(5, 15);     // 水泡大小
    this.speed = random(1, 4);  // 上升速度
    this.alpha = 255;           // 透明度
  }
  update() {
    this.y -= this.speed;
    this.alpha -= 5; // 逐漸消失，模擬破掉
  }
  display() {
    stroke(255, this.alpha);
    strokeWeight(1);
    noFill();
    circle(this.x, this.y, this.r * 2);
  }
  isFinished() {
    return this.alpha <= 0 || this.y < 0;
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
