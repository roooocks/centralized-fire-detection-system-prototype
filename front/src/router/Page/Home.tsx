import Point from "../../components/point/Point";
import usePoint from "../../components/point/usePoint";

export default function Home() {
  const { points, print } = usePoint();

  return (
    <div
      className="relative h-full w-full"
      onClick={(e) => {
        // 엘리먼트의 크기와 뷰포트에 상대적인 위치 정보를 제공하는 DOMRect 객체를 반환
        const rect = e.currentTarget.getBoundingClientRect();
        print(e.clientX - rect.left, e.clientY - rect.top);
      }}
    >
      <h1>클릭하면 빨간 원 나옴!</h1>

      {points.map((point) => (
        <Point key={point.id} {...point} />
      ))}
    </div>
  );
}
