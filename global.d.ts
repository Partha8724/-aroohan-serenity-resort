// This file ensures @react-three/fiber JSX types are registered globally.
// The R3F library already declares `JSX.IntrinsicElements extends ThreeElements`
// in its own type definitions. We just need to reference it.
/// <reference types="@react-three/fiber" />

// Style sheets imported for their effect (globals.css, lenis.css)
declare module "*.css";
