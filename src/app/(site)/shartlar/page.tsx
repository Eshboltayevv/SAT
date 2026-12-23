export const metadata = { title: 'Shartlar va maxfiylik' };
export default function Page() { return <div className="narrow"><h1>Shartlar va maxfiylik</h1><p className="notice"><b>Qoralama.</b> Huquqshunos tekshirmagan. Sayt ommaga ochilishidan oldin O‘zbekiston qonunchiligi bo‘yicha tekshiriladi.</p>
  <h2>Nima saqlaymiz</h2><ul><li>Mehmon: javoblar, natijalar va reja. Ism yoki email so‘ralmaydi.</li><li>Hisob: ism, email, parolning xeshi, imtihon sanasi va kunlik vaqt.</li><li>18 yoshgacha: tug‘ilgan sana so‘ralmaydi, faqat vasiy roziligi belgisi saqlanadi.</li></ul>
  <h2>Qancha saqlaymiz</h2><p>Faol bo‘lmagan mehmon ma’lumoti {process.env.GUEST_RETENTION_DAYS ?? 90} kundan keyin o‘chirish uchun belgilangan. Hisobni profil bo‘limida o‘zingiz o‘chirasiz.</p>
  <h2>Kimga beramiz</h2><p>Javoblaringiz tashqi AI modellariga yuborilmaydi. O‘qituvchi faqat o‘ziga biriktirilgan o‘quvchini ko‘radi. Ota-ona ko‘rishi uchun alohida rozilik kerak.</p>
  <h2>Natijalar</h2><p>Sinovlar mustaqil tuzilgan. Natija rasmiy SAT bali emas.</p></div>; }
