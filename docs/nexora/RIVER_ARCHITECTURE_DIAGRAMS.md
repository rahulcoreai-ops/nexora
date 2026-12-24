# NEXORA — River of Intelligence & Particle Globe Architecture Diagrams

## 1. Refresh-to-Globe-to-River Lifecycle Diagram

```mermaid
flowchart TD
    A["Browser Refresh (/)"] --> B["SSR & Initial Paint<br/>RiverStaticFallback (SVG Globe)<br/>0 Canvas Elements"]
    B --> C["React Hydration<br/>RiverRenderer mounted = true"]
    C --> D{"prefers-reduced-motion?"}
    D -- "Yes (and not ?river=3d)" --> E["reduced-static SVG Paths<br/>0 Canvas Elements"]
    D -- "No" --> F{"?river=2d or WebGL unavailable?"}
    F -- "Yes" --> G["RiverOfIntelligenceCanvas<br/>Legacy Canvas 2D Fallback (1 Canvas)"]
    F -- "No" --> H["requestIdleCallback / 32ms<br/>Dynamic Import RiverCanvas3D"]
    H --> I["WebGL Context + ShaderMaterial<br/>+ 128x4 LUT + BufferGeometry<br/>Lifecycle: INITIALIZING"]
    I --> J["GLOBE_FORMING (560ms)<br/>SVG Overlay Cross-Dissolve (320ms)<br/>after >= 2 visible GPU frames"]
    J --> K["GLOBE_ACTIVE (1050ms min hold)<br/>Multi-layer Spin + Meridional Wave<br/>Wait for Critical DOM Readiness"]
    K --> L["READY_TO_MORPH -> MORPHING_TO_RIVER<br/>(1050ms or 620ms if scrolled)<br/>Staggered GPU Swirl Interpolation"]
    L --> M["RIVER_ACTIVE<br/>Single THREE.Points Continuous Flow<br/>spaIntroCompleted = true"]
    M --> N["Scroll / Pointer / Theme Updates<br/>Attention-Aware FSM (ACTIVE_SCROLL,<br/>READING_IDLE, EXTENDED_IDLE, TAB_HIDDEN)"]
```

---

## 2. Real-Time Rendering & Data-Flow Architecture

```mermaid
flowchart LR
    subgraph Inputs ["Browser & Motion Inputs"]
        S["Motion useScroll / useVelocity / useSpring"]
        P["Pointer Events (mouse / pen)"]
        T["MutationObserver (data-theme)"]
        R["ResizeObserver + DOM Landmarks"]
        V["visibilitychange + prefers-reduced-motion"]
    end

    subgraph Controller ["Imperative Controller (Zero-Alloc Refs)"]
        MC["useRiverMotionController<br/>stepFrame()"]
        LC["stepRiverLoadingState<br/>(Globe -> Morph -> River FSM)"]
        MS["stepRiverMotionState<br/>(Attention-Aware Speed & Breath)"]
        LM["measureRiverDomLandmarks<br/>(7 Stages + Footer + 4 Card Centers)"]
    end

    subgraph R3F ["React Three Fiber (Single Persistent Canvas)"]
        RC["RiverCanvas3D<br/>frameloop: always | demand"]
        CAM["RiverCamera3D<br/>Section Depth + Pointer Parallax"]
        RP["RiverParticles3D<br/>Single THREE.Points (frustumCulled=false)"]
        WK["stepWakeTrail<br/>10-Tap Ring Buffer"]
        LUT["128x4 FloatType DataTexture"]
    end

    subgraph GPU ["GLSL Vertex & Fragment Shaders"]
        VS["RIVER_VERTEX_SHADER<br/>Pure Globe Fast-Path | Morph Swirl |<br/>4-Branch River LUT + Wake + Cull"]
        FS["RIVER_FRAGMENT_SHADER<br/>Layer Shape + Additive/Normal Blend"]
    end

    S --> MC
    P --> MC
    T --> MC
    R --> LM --> MC
    V --> MC

    MC --> LC
    MC --> MS
    MC --> RC

    LC --> CAM
    MS --> CAM
    MC --> RP
    RP --> WK
    LM --> LUT

    WK --> VS
    LUT --> VS
    CAM --> VS
    VS --> FS
```
