/**
 * Horario de atención: calcula si el local está abierto según la hora de Argentina.
 */
(function (CB) {
  "use strict";

  const TIME_ZONE = "America/Argentina/Buenos_Aires";
  const DAYS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const pad = n => String(n).padStart(2, "0");

  /** Devuelve día de la semana (0 = domingo) y minutos desde medianoche en Argentina */
  function argentinaClock(date = new Date()) {
    try {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: TIME_ZONE, weekday: "short", hour: "numeric", minute: "numeric", hour12: false
      }).formatToParts(date);
      const get = type => parts.find(p => p.type === type).value;
      return { day: DAYS[get("weekday")], minutes: (Number(get("hour")) % 24) * 60 + Number(get("minute")) };
    } catch (e) {
      return { day: date.getDay(), minutes: date.getHours() * 60 + date.getMinutes() };
    }
  }

  /**
   * @param {{day:number, minutes:number}} clock
   * @param {Array<[number,number,number,number]>} hours  Turnos [hDesde, mDesde, hHasta, mHasta]
   * @param {number[]} openDays  Días abiertos (por defecto lunes a sábado)
   * @returns {{open:boolean, label:string}}
   */
  function getStatus(clock, hours, openDays = [1, 2, 3, 4, 5, 6]) {
    const shifts = hours.map(([h1, m1, h2, m2]) => ({ from: h1 * 60 + m1, to: h2 * 60 + m2 }));
    const isOpenDay = openDays.includes(clock.day);
    const current = isOpenDay && shifts.find(s => clock.minutes >= s.from && clock.minutes < s.to);
    if (current) {
      const closesIn = current.to - clock.minutes;
      return { open: true, label: closesIn <= 30 ? `Abierto · cierra en ${closesIn} min` : "Abierto ahora" };
    }
    const nextToday = isOpenDay && shifts.find(s => clock.minutes < s.from);
    const next = nextToday || shifts[0];
    const time = `${Math.floor(next.from / 60)}:${pad(next.from % 60)}`;
    if (nextToday) return { open: false, label: `Cerrado · abre ${time}` };
    const tomorrow = (clock.day + 1) % 7;
    const opensTomorrow = openDays.includes(tomorrow);
    return { open: false, label: opensTomorrow ? `Cerrado · abre mañana ${time}` : `Cerrado · abre el lunes ${time}` };
  }

  CB.schedule = Object.freeze({ argentinaClock, getStatus });
})(window.CoffeeBreak = window.CoffeeBreak || {});
