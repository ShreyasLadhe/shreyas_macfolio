import {WindowControls} from "#components";
import useWindowStore from "#store/window.js";
import WindowWrapper from "#hoc/WindowWrapper.jsx";

const Image = () => {
    const data = useWindowStore((state) => state.windows.imgfile.data);

    if (!data) return null;

    const {name, imageUrl} = data;

    return (
        <>
            <div id="window-header">
                <WindowControls target="imgfile" />
                <h2>{name}</h2>
            </div>

            <div className="p-5 bg-white h-full overflow-y-auto">
                {imageUrl ? <img src={imageUrl} alt={name} className="w-full h-auto rounded-xl object-cover" /> : null}
            </div>
        </>
    );
};

const ImageWindow = WindowWrapper(Image, "imgfile");

export default ImageWindow;