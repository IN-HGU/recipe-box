import MenuItem from "./MenuItem";

// 식사 한 개(아침/점심/저녁)의 메뉴 목록
function MealMenu({ section, ratingSummaries, onSelectDish }) {
    if (section.options.length === 0) {
        return <p className="text-secondary small mb-0">이 시간에는 메뉴가 없습니다.</p>;
    }

    return section.options.map((dishes, optionIndex) => (
        <div key={optionIndex}>
            {optionIndex > 0 && <p className="text-center text-secondary small my-2">또는</p>}
            <div className="list-group">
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
            </div>
        </div>
    ));
}

// 식당(또는 학생식당의 코너) 하나를 Bootstrap Card로 보여준다.
export default function CafeteriaSection({ cafeteria, ratingSummaries, onSelectDish }) {
    const { sections } = cafeteria;
    const hasMenu = sections.some((section) => section.options.length > 0);

    return (
        <article className="card shadow-sm border-0">
            <h3 className="card-header bg-hgu-subtle text-hgu fs-5 fw-bold text-center py-3 border-0">
                {cafeteria.name}
            </h3>
            <div className="card-body">
                {cafeteria.unassigned && (
                    <p className="text-secondary small">일부 메뉴가 누락되어 코너 또는 식사 시간대를 확인할 수 없습니다.</p>
                )}

                {/* 메뉴가 없는 곳은 같은 카드 안에 한 줄만 보여준다 */}
                {!hasMenu && !cafeteria.unassigned && (
                    <p className="text-secondary text-center small mb-0">
                        {cafeteria.unavailable ? "식단을 확인할 수 없습니다." : "오늘 메뉴가 없습니다."}
                    </p>
                )}

                {hasMenu && (
                    sections.map((section) => (
                        <section key={section.sourceRow} className="mb-3">
                            {section.label && <h4 className="fs-6 fw-bold text-hgu mb-2">{section.label}</h4>}
                            <MealMenu
                                section={section}
                                ratingSummaries={ratingSummaries}
                                onSelectDish={onSelectDish}
                            />
                        </section>
                    ))
                )}
            </div>
        </article>
    );
}
