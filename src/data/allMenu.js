// 날짜별로 저장해 둔 식단 파일(data/campus-menu-history)을 모아서
// "전체 메뉴" 목록을 만든다.
// 새 날짜 파일이 추가되면 아래 import와 menuHistory 배열에 한 줄씩 추가하면 된다.
import menu20261130 from "../../data/campus-menu-history/2026-11-30.json";
import menu20261201 from "../../data/campus-menu-history/2026-12-01.json";
import menu20261202 from "../../data/campus-menu-history/2026-12-02.json";

const menuHistory = [
  { date: "2026-11-30", cafeterias: menu20261130 },
  { date: "2026-12-01", cafeterias: menu20261201 },
  { date: "2026-12-02", cafeterias: menu20261202 },
];

// 식당을 보여줄 순서
const CAFETERIA_ORDER = ["haksik", "moms", "hyoam"];

// 코너가 없는 식당(맘스키친, 라운지)의 메뉴를 묶을 이름
const NO_CORNER = "메뉴";

export const menuDates = menuHistory.map((day) => day.date);

// 식당 → 코너 → 메뉴 순서로 묶고, 같은 메뉴(dishId)는 한 번만 넣는다.
// 메뉴마다 마지막으로 나온 날짜(lastServed)를 함께 저장한다.
function buildAllMenu() {
  const cafeterias = [];

  for (const day of menuHistory) {
    for (const cafeteriaData of day.cafeterias) {
      let cafeteria = cafeterias.find((item) => item.key === cafeteriaData.key);
      if (!cafeteria) {
        cafeteria = { key: cafeteriaData.key, name: cafeteriaData.name, corners: [] };
        cafeterias.push(cafeteria);
      }

      for (const section of cafeteriaData.sections) {
        for (const option of section.options) {
          for (const dish of option) {
            if (!dish.dishId) continue;

            const cornerName = dish.corner || NO_CORNER;
            let corner = cafeteria.corners.find((item) => item.name === cornerName);
            if (!corner) {
              corner = { name: cornerName, dishes: [] };
              cafeteria.corners.push(corner);
            }

            const savedDish = corner.dishes.find((item) => item.dishId === dish.dishId);
            if (savedDish) {
              // 파일이 날짜 순서대로 들어 있으므로 나중 날짜로 덮어쓴다.
              savedDish.lastServed = day.date;
            } else {
              corner.dishes.push({ ...dish, lastServed: day.date });
            }
          }
        }
      }
    }
  }

  // 식당은 정해진 순서로, 메뉴는 가나다순으로 정렬한다.
  cafeterias.sort((a, b) => CAFETERIA_ORDER.indexOf(a.key) - CAFETERIA_ORDER.indexOf(b.key));
  for (const cafeteria of cafeterias) {
    for (const corner of cafeteria.corners) {
      corner.dishes.sort((a, b) => a.name.localeCompare(b.name, "ko"));
    }
  }

  return cafeterias;
}

export const allMenu = buildAllMenu();
