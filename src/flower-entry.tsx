import React from "react";
import {Composition,registerRoot} from "remotion";
import {Flower,FlowerCast} from "./flower/Flower";
function Root(){return <><Composition id="Flower" component={Flower} durationInFrames={52} fps={16} width={720} height={1280}/>
<Composition id="FlowerMotion" component={Flower} defaultProps={{motion:true}} durationInFrames={94} fps={24} width={720} height={1280}/>
<Composition id="FlowerCast" component={FlowerCast} durationInFrames={1} fps={16} width={1200} height={1000}/></>}
registerRoot(Root);
