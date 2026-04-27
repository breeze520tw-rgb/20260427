// Hand Pose Detection with ml5.js
// https://thecodingtrain.com/tracks/ml5js-beginners-guide/ml5/hand-pose

let video;
let handPose;
let hands = [];
let bubbles = []; // 儲存水泡的陣列

function preload() {
  // Initialize HandPose model with flipped video input
  handPose = ml5.handPose({ flipped: true });
}

function mousePressed() {
  console.log(hands);
}

function gotHands(results) {
  hands = results;
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  video = createCapture(VIDEO, { flipped: true });
  video.hide();

  // Start detecting hands
  handPose.detectStart(video, gotHands);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function draw() {
  background('#e7c6ff');

  // 計算影像顯示的寬高（全螢幕的 50%）及位置
  let vW = width * 0.5;
  let vH = height * 0.5;
  let vX = (width - vW) / 2;
  let vY = (height - vH) / 2;

  // 1. 繪製置中文字 (放在影像下方或上方視需求，這裡先畫文字，稍後若要顯眼可移至最後)
  push();
  fill(0);
  noStroke();
  textSize(40);
  textAlign(CENTER, CENTER);
  // 顯示文字
  text('414OOO183王O崴', width / 2, height / 2);
  pop();

  // 2. 繪製擷取的影像
  image(video, vX, vY, vW, vH);

  // Ensure at least one hand is detected
  if (hands.length > 0) {
    for (let hand of hands) {
      if (hand.confidence > 0.1) {
        // 定義要連線的關鍵點群組
        let fingerParts = [
          [0, 1, 2, 3, 4],     // 大拇指
          [5, 6, 7, 8],        // 食指
          [9, 10, 11, 12],     // 中指
          [13, 14, 15, 16],    // 無名指
          [17, 18, 19, 20]     // 小指
        ];

        // 繪製連線
        for (let part of fingerParts) {
          for (let i = 0; i < part.length - 1; i++) {
            let p1 = hand.keypoints[part[i]];
            let p2 = hand.keypoints[part[i + 1]];

            let x1 = map(p1.x, 0, video.width, vX, vX + vW);
            let y1 = map(p1.y, 0, video.height, vY, vY + vH);
            let x2 = map(p2.x, 0, video.width, vX, vX + vW);
            let y2 = map(p2.y, 0, video.height, vY, vY + vH);

            stroke(hand.handedness == "Left" ? color(255, 0, 255) : color(255, 255, 0));
            strokeWeight(3);
            line(x1, y1, x2, y2);
          }
        }

        // Loop through keypoints and draw circles
        for (let i = 0; i < hand.keypoints.length; i++) {
          let keypoint = hand.keypoints[i];

          // 將關鍵點座標映射到縮放並移動後的影像位置
          let x = map(keypoint.x, 0, video.width, vX, vX + vW);
          let y = map(keypoint.y, 0, video.height, vY, vY + vH);

          // Color-code based on left or right hand
          if (hand.handedness == "Left") {
            fill(255, 0, 255);
          } else {
            fill(255, 255, 0);
          }

          noStroke();
          circle(x, y, 12);

          // 3. 在指尖 (4, 8, 12, 16, 20) 產生水泡
          let tips = [4, 8, 12, 16, 20];
          if (tips.includes(i)) {
            // 限制產生頻率，避免水泡過多
            if (random(1) < 0.2) {
              bubbles.push(new Bubble(x, y));
            }
          }
        }
      }
    }
  }

  // 4. 更新並顯示所有水泡
  for (let i = bubbles.length - 1; i >= 0; i--) {
    bubbles[i].update();
    bubbles[i].display();
    // 如果水泡透明度歸零或超出螢幕則移除 (自動破掉)
    if (bubbles[i].isFinished()) {
      bubbles.splice(i, 1);
    }
  }
}

// 水泡類別定義
class Bubble {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.r = random(10, 25);
    this.speed = random(1, 4);
    this.alpha = 200;
  }
  update() {
    this.y -= this.speed; // 往上移動
    this.alpha -= 2;      // 逐漸消失 (破掉的過程)
  }
  display() {
    stroke(255, this.alpha);
    strokeWeight(1.5);
    noFill();
    circle(this.x, this.y, this.r);
  }
  isFinished() {
    return this.alpha <= 0 || this.y < 0;
  }
}
