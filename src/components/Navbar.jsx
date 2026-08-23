import dayjs from "dayjs"
import useWindowStore from "#store/window.js";
import {navIcons, navLinks} from "#constants/index.js";

const Navbar = () => {
    const { openWindow } = useWindowStore()

    return (
        <nav>
            <div>
                <img src="images/logo.svg" alt="mac_logo" />
                <p className="font-bold">Shreyas's MacFolio</p>

                <ul>
                    {navLinks.map(({id, name, type}) => (
                        <li key={id} onClick={() => openWindow(type)}>
                            <p>{name}</p>
                        </li>
                    ))}
                </ul>
            </div>
            <div>
                <ul>
                    {navIcons.map(({id, img}) => (
                        <li key={id}>
                            <img src={img} className="icon-hover" alt={`icon-${id}`} />
                        </li>
                    ))}
                </ul>

                <time>{dayjs().format("ddd MMM D h:mm A")}</time>
            </div>
        </nav>
    )
}
export default Navbar
