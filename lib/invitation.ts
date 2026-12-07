export const INVITATION = {
  name: "Г. Уярал",
  possessiveName: "Г.Уяралын",
  age: 1,
  year: 2026,
  month: 12,
  day: 12,
  time: "18:00",
  venue: "Koko Kids House",
  address: ["Зайсан, Богд уулын энгэрт", "Хан Голомт Резиденс", "Club House-н 1 давхар"],
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Koko+Kids+House+Zaisan+Khan+Golomt+Residence+Ulaanbaatar",
  portrait: "/uyaral-portrait.webp",
};

const { year, month, day, time, possessiveName } = INVITATION;

export const INVITATION_ORIGIN = "https://uyrals-birthday.vercel.app";
export const INVITATION_TITLE = `${possessiveName} төрсөн өдрийн урилга`;
export const INVITATION_MONTH_DAY = `${month}-р сарын ${day}`;
export const INVITATION_DATE = `${year} оны ${INVITATION_MONTH_DAY}`;
export const EVENT_START = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}T${time}:00+08:00`;
