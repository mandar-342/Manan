// An original short Marathi page, drawn as a photo, for trying Manan without a book at hand.
const TITLE = "गावातलं वाचनालय";
const PARAS = [
  "आमच्या गावात एक छोटंसं वाचनालय आहे. तिथे लाकडी कपाटं आणि जुनी, पिवळसर पानांची पुस्तकं आहेत.",
  "संध्याकाळी शाळा सुटली की मुलं तिथे धावत येतात. ग्रंथपाल काका प्रत्येकाला एक नवीन गोष्ट सुचवतात.",
  "एखादं पान समजलं नाही, तर ते हसून ते पान पुन्हा वाचून दाखवतात आणि अवघड शब्दाचा अर्थ सोप्या भाषेत सांगतात.",
  "त्यांच्या मते, रोज दहा पानं वाचणारा माणूस कधीच एकटा पडत नाही, कारण त्याच्या सोबत नेहमी कोणीतरी बोलत असतं.",
];

export const SAMPLE_BOOK = `Sample · ${TITLE}`;

export async function samplePage(): Promise<File> {
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-devanagari").trim() || "serif";
  await document.fonts.load(`32px ${family}`, TITLE).catch(() => {});

  const W = 1200;
  const H = 1600;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f4ecdd";
  g.fillRect(0, 0, W, H);
  // A soft shadow toward the spine, like a real photographed page.
  const spine = g.createLinearGradient(0, 0, 160, 0);
  spine.addColorStop(0, "rgba(70,45,20,0.22)");
  spine.addColorStop(1, "rgba(70,45,20,0)");
  g.fillStyle = spine;
  g.fillRect(0, 0, 160, H);

  g.fillStyle = "#2a1d14";
  g.textBaseline = "top";
  g.font = `600 64px ${family}`;
  g.fillText(TITLE, 150, 150);

  g.font = `40px ${family}`;
  let y = 300;
  for (const para of PARAS) {
    let line = "";
    for (const word of para.split(" ")) {
      const next = line ? `${line} ${word}` : word;
      if (g.measureText(next).width > W - 300 && line) {
        g.fillText(line, 150, y);
        y += 66;
        line = word;
      } else line = next;
    }
    g.fillText(line, 150, y);
    y += 110;
  }
  g.font = `30px ${family}`;
  g.fillStyle = "#7b6650";
  g.fillText("१२", W / 2 - 15, H - 120);

  const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), "image/jpeg", 0.9));
  return new File([blob], "sample-page.jpg", { type: "image/jpeg" });
}
