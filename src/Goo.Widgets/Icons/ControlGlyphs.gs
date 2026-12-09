package Goo.Widgets

import Goo

internal shared class ControlGlyphs {
    internal let Check VectorPath = VectorPath.Parse("M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z", 24.0, 24.0)
    internal let Minus VectorPath = VectorPath.Parse("M5 11h14v2H5z", 24.0, 24.0)
    internal let Close VectorPath = VectorPath.Parse(
        "M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z",
        24.0,
        24.0
    )
    internal let ChevronLeft VectorPath = VectorPath.Parse("M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z", 24.0, 24.0)
    internal let ChevronRight VectorPath = VectorPath.Parse(
        "M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z",
        24.0,
        24.0
    )
    internal let ChevronUp VectorPath = VectorPath.Parse("M12 8l-6 6 1.41 1.41L12 10.83l4.59 4.58L18 14z", 24.0, 24.0)
    internal let ChevronDown VectorPath = VectorPath.Parse("M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z", 24.0, 24.0)
    internal let Search VectorPath = VectorPath.Parse(
        "M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z",
        24.0,
        24.0
    )
    internal let Info VectorPath = VectorPath.Parse(
        "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z",
        24.0,
        24.0
    )
    internal let CheckCircle VectorPath = VectorPath.Parse(
        "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z",
        24.0,
        24.0
    )
    internal let Warning VectorPath = VectorPath.Parse("M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z", 24.0, 24.0)
    internal let Error VectorPath = VectorPath.Parse(
        "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z",
        24.0,
        24.0
    )
    internal let Eye VectorPath = VectorPath.Parse(
        "M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z",
        24.0,
        24.0
    )
    internal let EyeOff VectorPath = VectorPath.Parse(
        "M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46A11.804 11.804 0 0 0 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27z",
        24.0,
        24.0
    )
    internal let Calendar VectorPath = VectorPath.Parse(
        "M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2z",
        24.0,
        24.0
    )
    internal let Copy VectorPath = VectorPath.Parse(
        "M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z",
        24.0,
        24.0
    )
    internal let Star VectorPath = VectorPath.Parse(
        "M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z",
        24.0,
        24.0
    )
    internal let Plus VectorPath = VectorPath.Parse("M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z", 24.0, 24.0)
    internal let MoreHorizontal VectorPath = VectorPath.Parse(
        "M6 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm12 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm-6 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z",
        24.0,
        24.0
    )
    internal let WindowMinimize VectorPath = VectorPath.Parse("M5 12h14v1.5H5z", 24.0, 24.0)
    internal let WindowMaximize VectorPath = VectorPath.Parse("M5 5h14v14H5V5zm1.5 1.5v11h11v-11h-11z", 24.0, 24.0)
    internal let WindowRestore VectorPath = VectorPath.Parse(
        "M8 5h11v11h-2V7H8V5zm-3 3h11v11H5V8zm1.5 1.5v8h8v-8h-8z",
        24.0,
        24.0
    )
    internal let Clock VectorPath = VectorPath.Parse(
        "M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.5-13H11v6l5.2 3.2.8-1.3-4.5-2.7V7z",
        24.0,
        24.0
    )
    internal let ArrowUp VectorPath = VectorPath.Parse(
        "M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8-8 8z",
        24.0,
        24.0
    )
    internal let ArrowDown VectorPath = VectorPath.Parse(
        "M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8 8-8z",
        24.0,
        24.0
    )

    internal func Icon(path VectorPath, size float64 = 16.0, color Color? = nil) Shape -> Shape{
        Path: path,
        Width: size,
        Height: size,
        Fit: ContentFit.Contain,
        Fill: if let c = color {
            Paint(c)
        } else {
            Paint.CurrentColor
        },
        Accessibility: Accessibility{Hidden: true},
    }
}
