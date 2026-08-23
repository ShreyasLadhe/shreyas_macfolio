import {WindowControls} from "#components";
import useWindowStore from "#store/window.js";
import WindowWrapper from "#hoc/WindowWrapper.jsx";

const Text = () => {
    const data = useWindowStore((state) => state.windows.txtfile.data);

    if (!data) return null;

    const {name, image, subtitle, description} = data;

    return (
        <>
            <div id="window-header">
                <WindowControls target="txtfile" />
                <h2>{name}</h2>
            </div>

            <div className="p-5 space-y-4 bg-white h-full overflow-y-auto">
                {image ? <img src={image} alt={name} className="w-28 h-28 rounded-xl object-cover" /> : null}
                {subtitle ? <h3 className="font-semibold text-lg">{subtitle}</h3> : null}
                {Array.isArray(description)
                    ? description.map((paragraph, index) => <p key={`${name}-${index}`}>{paragraph}</p>)
                    : null}
            </div>
        </>
    );
};

const TextWindow = WindowWrapper(Text, "txtfile");

export default TextWindow;