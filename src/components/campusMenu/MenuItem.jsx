// 메뉴 한 줄: 왼쪽에 메뉴 이름, 오른쪽에 별점 배지와 › 표시
// 평가가 없으면 배지를 보여주지 않는다.
export default function MenuItem({ dish, average, detail, onSelectDish }) {
    const dishDetails = (
        <>
            <span className="me-2">
                {dish.name}
                {detail && <small className="d-block text-secondary">{detail}</small>}
            </span>
            <span className="d-flex align-items-center gap-2 flex-shrink-0">
                {average != null && (
                    <span className="badge rounded-pill text-bg-warning">★ {average.toFixed(1)}</span>
                )}
                {onSelectDish && <span className="menu-item-arrow text-secondary fs-5" aria-hidden="true">›</span>}
            </span>
        </>
    );

    const itemClass = "list-group-item d-flex justify-content-between align-items-center";

    return onSelectDish ? (
        <button
            type="button"
            className={itemClass + " list-group-item-action menu-item"}
            title="리뷰 보기"
            onClick={() => onSelectDish(dish)}
        >
            {dishDetails}
        </button>
    ) : (
        <div className={itemClass}>{dishDetails}</div>
    );
}
