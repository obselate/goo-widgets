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
            new Disclosure("C# Details", Expanded, v => Expanded = v, new Text("Shown")),
            new SplitPane(new Text("A"), new Text("B"), 0.5) { Style = new Style { Height = 80 } },
            new Tooltip("Tip", new ActionButton("C# Tip")),
            new HoverCard(new ActionButton("C# Hover"), new Text("Card")),
            new Drawer(false, new Text("Drawer body")),
            new ToastHost([new ToastItem("n1", "C# Notice") { Duration = TimeSpan.Zero }]),
            new MenuButton("C# Menu", [new Goo.Widgets.MenuItem("m1", "Run Task")], id => SelectedMenu = id),
            new StatusBar([new StatusBarItem("sb1", "Ready")]),
            new TabBar([new NavigationItem("t1", "Tab 1"), new NavigationItem("t2", "Tab 2")], SelectedTab, id => SelectedTab = id),
            new Breadcrumb([new BreadcrumbItem("r", "Root"), new BreadcrumbItem("c", "Child")], id => SelectedCrumb = id),
            new NavigationRail([new NavigationItem("home", "Home"), new NavigationItem("settings", "Settings")], SelectedNav, id => SelectedNav = id) { Expanded = true },
            new Dialog(DialogOpen, "Confirm", new Text("Proceed?"), v => DialogOpen = v)
            {
                Preset = DialogPreset.Confirm,
                OnConfirm = () => Confirmed = true,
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
        var window = new Window { Root = cell };
        AccessibilityHost.SetAdapter(window, a11y);
        window.Attach(host);
        host.SetFocused(true);
        var dt = TimeSpan.FromMilliseconds(16);
        host.RenderFrame(dt);
        host.RenderFrame(dt);

        var disclosure = FindByName(a11y.Tree?.Root, "C# Details");
        Assert.NotNull(disclosure);
        Assert.True(AccessibilityHost.PerformAction(window, disclosure!.Id, new AccessibilityActionRequest(AccessibilityAction.Activate)));
        host.RenderFrame(dt);
        Assert.True(cell.Expanded);

        var tab2 = FindByName(a11y.Tree?.Root, "Tab 2");
        Assert.NotNull(tab2);
        Assert.True(AccessibilityHost.PerformAction(window, tab2!.Id, new AccessibilityActionRequest(AccessibilityAction.Activate)));
        host.RenderFrame(dt);
        Assert.Equal("t2", cell.SelectedTab);

        var menuTrigger = FindByName(a11y.Tree?.Root, "C# Menu");
        Assert.NotNull(menuTrigger);
        Assert.True(AccessibilityHost.PerformAction(window, menuTrigger!.Id, new AccessibilityActionRequest(AccessibilityAction.Activate)));
        host.RenderFrame(dt);
        var runTask = FindByName(a11y.Tree?.Root, "Run Task");
        Assert.NotNull(runTask);
        Assert.True(AccessibilityHost.PerformAction(window, runTask!.Id, new AccessibilityActionRequest(AccessibilityAction.Activate)));
        host.RenderFrame(dt);
        Assert.Equal("m1", cell.SelectedMenu);

        var rootCrumb = FindByName(a11y.Tree?.Root, "Root");
        Assert.NotNull(rootCrumb);
        Assert.True(AccessibilityHost.PerformAction(window, rootCrumb!.Id, new AccessibilityActionRequest(AccessibilityAction.Activate)));
        host.RenderFrame(dt);
        Assert.Equal("r", cell.SelectedCrumb);

        var settings = FindByName(a11y.Tree?.Root, "Settings");
        Assert.NotNull(settings);
        Assert.True(AccessibilityHost.PerformAction(window, settings!.Id, new AccessibilityActionRequest(AccessibilityAction.Activate)));
        host.RenderFrame(dt);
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
