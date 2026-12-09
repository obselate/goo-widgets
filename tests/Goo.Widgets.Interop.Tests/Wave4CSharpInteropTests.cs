using Goo;
using Goo.Embedding;
using Goo.Widgets;
using Xunit;
using Blob = Goo.Blob;

namespace Goo.Widgets.Interop.Tests;

file sealed class Wave4HeadlessHost : EmbeddedWindowHost
{
    protected override void RequestFrame() { }
}

file sealed class Wave4CaptureAccessibility : AccessibilityAdapter
{
    public AccessibilityTree? Tree { get; private set; }
    public void Update(AccessibilityTree tree) => Tree = tree;
}

file sealed class CSharpWave4Cell : Cell
{
    public bool Expanded { get; private set; }
    public string SelectedTab { get; private set; } = "t1";
    public string SelectedMenu { get; private set; } = "";
    public string SelectedCrumb { get; private set; } = "";
    public string SelectedNav { get; private set; } = "home";
    public bool DialogOpen { get; private set; }
    public bool Confirmed { get; private set; }

    protected override Blob Build() => new Column
    {
        Gap = 8,
        Children =
        [
            new WindowChrome("C# App"),
            new AppBar("C# Bar"),
            new ListRow("C# Row", "Details"),
            new Disclosure("C# Details", Expanded, (Action<bool>)(v => Expanded = v), new Text("Shown")),
            new SplitPane(new Text("A"), new Text("B"), 0.5) { Style = new Style { Height = 80 } },
            new Tooltip("Tip", new ActionButton("C# Tip")),
            new HoverCard(new ActionButton("C# Hover"), new Text("Card")),
            new Drawer(false, new Text("Drawer body")),
            new ToastHost([new ToastItem("n1", "C# Notice") { DurationMs = 0.0 }]),
            new MenuButton("C# Menu", [new MenuItem("m1", "Run Task")], (Action<string>)(id => SelectedMenu = id)),
            new StatusBar([new StatusBarItem("sb1", "Ready")]),
            new TabBar([new NavigationItem("t1", "Tab 1"), new NavigationItem("t2", "Tab 2")], SelectedTab, (Action<string>)(id => SelectedTab = id)),
            new Breadcrumb([new BreadcrumbItem("r", "Root"), new BreadcrumbItem("c", "Child")], (Action<string>)(id => SelectedCrumb = id)),
            new NavigationRail([new NavigationItem("home", "Home"), new NavigationItem("settings", "Settings")], SelectedNav, (Action<string>)(id => SelectedNav = id)) { Expanded = true },
            new Dialog(DialogOpen, "Confirm", new Text("Proceed?"), (Action<bool>)(v => DialogOpen = v))
            {
                Preset = DialogPreset.Confirm,
                OnConfirm = (Action)(() => Confirmed = true),
            },
            new CommandPalette(false, [new CommandItem("cmd", "Run Command")]),
        ]
    };
}

[Collection("GooWindow")]
public sealed class Wave4CSharpInteropTests
{
    [Fact]
    public void AllWave4WidgetsComposeImplicitlyAndInvokeCSharpCallbacks()
    {
        using var host = new Wave4HeadlessHost();
        host.Resize(800, 900, 800, 900);
        var a11y = new Wave4CaptureAccessibility();
        var cell = new CSharpWave4Cell();
        var window = new Window { Root = cell, AccessibilityAdapter = a11y };
        window.Attach(host);
        host.SetFocused(true);
        host.RenderFrame(0.016);
        host.RenderFrame(0.016);

        var disclosure = FindByName(a11y.Tree?.Root, "C# Details");
        Assert.NotNull(disclosure);
        Assert.True(window.PerformAccessibilityAction(disclosure!.Id, new AccessibilityActionRequest(AccessibilityAction.Activate)));
        host.RenderFrame(0.016);
        Assert.True(cell.Expanded);

        var tab2 = FindByName(a11y.Tree?.Root, "Tab 2");
        Assert.NotNull(tab2);
        Assert.True(window.PerformAccessibilityAction(tab2!.Id, new AccessibilityActionRequest(AccessibilityAction.Activate)));
        host.RenderFrame(0.016);
        Assert.Equal("t2", cell.SelectedTab);

        var menuTrigger = FindByName(a11y.Tree?.Root, "C# Menu");
        Assert.NotNull(menuTrigger);
        Assert.True(window.PerformAccessibilityAction(menuTrigger!.Id, new AccessibilityActionRequest(AccessibilityAction.Activate)));
        host.RenderFrame(0.016);
        var runTask = FindByName(a11y.Tree?.Root, "Run Task");
        Assert.NotNull(runTask);
        Assert.True(window.PerformAccessibilityAction(runTask!.Id, new AccessibilityActionRequest(AccessibilityAction.Activate)));
        host.RenderFrame(0.016);
        Assert.Equal("m1", cell.SelectedMenu);

        var rootCrumb = FindByName(a11y.Tree?.Root, "Root");
        Assert.NotNull(rootCrumb);
        Assert.True(window.PerformAccessibilityAction(rootCrumb!.Id, new AccessibilityActionRequest(AccessibilityAction.Activate)));
        host.RenderFrame(0.016);
        Assert.Equal("r", cell.SelectedCrumb);

        var settings = FindByName(a11y.Tree?.Root, "Settings");
        Assert.NotNull(settings);
        Assert.True(window.PerformAccessibilityAction(settings!.Id, new AccessibilityActionRequest(AccessibilityAction.Activate)));
        host.RenderFrame(0.016);
        Assert.Equal("settings", cell.SelectedNav);
    }

    private static AccessibilityNode? FindByName(AccessibilityNode? node, string name)
    {
        if (node is null) return null;
        if (node.Name == name) return node;
        foreach (var child in node.Children)
        {
            var found = FindByName(child, name);
            if (found is not null) return found;
        }
        return null;
    }
}
