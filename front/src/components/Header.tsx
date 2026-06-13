import { Menu } from "lucide-react";
import { useState } from "react";
import Nav from "./Nav";

export default function Header() {
  const [show, isSetShow] = useState(false);

  return (
    <header className="bg-amber-300 w-full h-16">
      <div>중앙 집중 화염 감지기</div>
      <Menu onClick={() => isSetShow((show) => !show)} />

      {show && <Nav />}
    </header>
  );
}
