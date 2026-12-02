import MenuItem from "./MenuItem";

export default function CafeteriaSection({ cafeteria, ratingSummaries, onSelectDish }) {
    return (
        <article className="campus-menu-card">
            <h2>{cafeteria.name}</h2>
            {cafeteria.unavailable && <p>식단을 확인할 수 없습니다.</p>}
            {cafeteria.unassigned && <p>일부 메뉴가 누락되어 코너 또는 식사 시간대를 확인할 수 없습니다.</p>}
            {!cafeteria.sections.length && !cafeteria.unavailable && !cafeteria.unassigned
                && <p>오늘 등록된 메뉴가 없습니다.</p>}
            {cafeteria.sections.map(({ sourceRow, label, options }) => (
                <section key={sourceRow}>
                    <h3>{label}</h3>
                    {options.length === 0 && <p>오늘 등록된 메뉴가 없습니다.</p>}
                    {options.map((dishes, optionIndex) => (
                        <div key={optionIndex}>
                            {optionIndex > 0 && <p className="campus-menu-option">또는</p>}
                            <ul>
                                {dishes.map((dish, dishIndex) => {
                                    const rating = ratingSummaries.get(dish.dishId);
                                    const average = rating ? rating.total / rating.count : null;

                                    return (
                                        <MenuItem
                                            key={`${dish.dishId}-${dishIndex}`}
                                            dish={dish}
                                            average={average}
                                            onSelectDish={dish.dishId ? onSelectDish : undefined}
                                        />
                                    );
                                })}
                            </ul>
                        </div>
                    ))}
                </section>
            ))}
        </article>
    );
}
