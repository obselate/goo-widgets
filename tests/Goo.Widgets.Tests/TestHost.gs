package Goo.Widgets.Tests

import Goo
import Goo.Embedding
import System

internal class HeadlessHost : EmbeddedWindowHost {
    protected override func RequestFrame() { }
}

internal class TestAccessibility : AccessibilityAdapter {
    internal var Tree AccessibilityTree?

    public func Update(tree AccessibilityTree) {
        Tree = tree
    }
}

internal class DelegateCell : Cell {
    private let build() -> Blob
    internal var BuildCount int32

    internal init(build() -> Blob) {
        this.build = build
    }

    protected override func Build() Blob {
        BuildCount++
        return build()
    }

    internal func TriggerRebuild() {
        Rebuild()
    }
}

internal class TestHarness : IDisposable {
    internal let Host HeadlessHost
    internal let Accessibility TestAccessibility
    internal let Window Window

    internal init(root Cell, theme Theme? = nil, width int32 = 800, height int32 = 600) {
        Host = HeadlessHost()
        Host.Resize(width, height, width, height)
        Accessibility = TestAccessibility()
        Window = Window{Root: root, Theme: theme}
        AccessibilityHost.SetAdapter(Window, Accessibility)
        var ready = false
        try {
            Window.Attach(Host)
            Host.SetFocused(true)
            Step()
            ready = true
        } finally {
            if !ready {
                Host.Dispose()
            }
        }
    }

    internal func Step(dt float64 = 0.016) {
        Host.RenderFrame(TimeSpan.FromSeconds(dt))
    }

    internal func FindNode(predicate(AccessibilityNode) -> bool) AccessibilityNode? ->
    findIn(Accessibility.Tree?.Root, predicate)

    internal func FindByName(name string) AccessibilityNode? ->
    FindNode(node -> node.Name == name)

    internal func FindByText(text string) AccessibilityNode? ->
    FindNode(node -> node.Name == text || node.Value == text)

    internal func FindByRole(role AccessibilityRole) AccessibilityNode? ->
    FindNode(node -> node.Role == role)

    internal func Activate(name string) bool {
        guard let target = FindByName(name) else {
            return false
        }
        let ok = AccessibilityHost.PerformAction(Window, target.Id, AccessibilityActionRequest(AccessibilityAction.Activate))
        Step()
        return ok
    }

    internal func Click(name string) {
        let bounds = FindByName(name)!!.VisibleBounds!!
        let x = bounds.X + bounds.Width / 2.0
        let y = bounds.Y + bounds.Height / 2.0
        Host.Input.PointerPress(1, PointerDevice.Mouse, x, y, PointerButton.Primary, KeyModifiers.None, 1.0F)
        Host.Input.PointerRelease(1, PointerDevice.Mouse, x, y, PointerButton.Primary, KeyModifiers.None, 0.0F)
        Step()
    }

    internal func Focus(name string) bool {
        guard let target = FindByName(name) else {
            return false
        }
        let ok = AccessibilityHost.PerformAction(Window, target.Id, AccessibilityActionRequest(AccessibilityAction.Focus))
        Step()
        return ok
    }

    internal func PerformAction(name string, request AccessibilityActionRequest) bool {
        guard let target = FindByName(name) else {
            return false
        }
        let ok = AccessibilityHost.PerformAction(Window, target.Id, request)
        Step()
        return ok
    }

    internal func PressKey(key Key, modifiers KeyModifiers = default(KeyModifiers)) {
        let input = PlatformInput.For(Window)
        input.KeyPress(key, modifiers)
        input.KeyRelease(key, modifiers)
        Step()
    }

    internal func TypeText(text string) {
        let _ = PlatformInput.For(Window).CommitText(text)
        Step()
    }

    public func Dispose() {
        Host.Dispose()
    }

    shared {
        private func findIn(node AccessibilityNode?, predicate(AccessibilityNode) -> bool) AccessibilityNode? {
            guard let current = node else {
                return nil
            }
            if predicate(current) {
                return current
            }
            for child in current.Children {
                if let found = findIn(child, predicate) {
                    return found
                }
            }
            return nil
        }
    }
}
