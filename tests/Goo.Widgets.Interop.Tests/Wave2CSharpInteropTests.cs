using Goo;
using Goo.Embedding;
using Goo.Widgets;
using Xunit;
using Blob = Goo.Blob;

namespace Goo.Widgets.Interop.Tests;

file sealed class Wave2HeadlessHost : EmbeddedWindowHost
{
    protected override void RequestFrame() { }
}

file sealed class Wave2CaptureAccessibility : AccessibilityAdapter
{
    public AccessibilityTree? Tree { get; private set; }
    public void Update(AccessibilityTree tree) => Tree = tree;
}

file sealed class CSharpWave2Cell : Cell
{
    public int Clicks { get; private set; }
    public bool Accepted { get; private set; }
    public bool Enabled { get; private set; }
    public string Radio { get; private set; } = "one";
    public string Segment { get; private set; } = "a";
    public int Step { get; private set; }
    public double Rating { get; private set; } = 3.0;

    protected override Blob Build() => new Column
    {
        Gap = 8,
        Children =
        [
            new ActionButton("Run", (Action)(() => Clicks++), ButtonVariant.Primary),
            new IconButton(new Text("X"), "Close", (Action)(() => Clicks += 10)),
            new ToggleButton(Accepted, (Action<bool>)(v => Accepted = v), "Accept"),
            new Checkbox(Accepted, (Action<bool>)(v => Accepted = v), "Agree"),
            new ToggleSwitch(Enabled, (Action<bool>)(v => Enabled = v), "Sync"),
            new RadioGroup(
                [new RadioOption("one", "One"), new RadioOption("two", "Two")],
                Radio,
                (Action<string>)(id => Radio = id)),
            new ToggleGroup(
                [new ToggleOption("a", "Alpha"), new ToggleOption("b", "Beta")],
                Segment,
                (Action<string>)(id => Segment = id)),
            new Stepper(["First", "Second"], Step, (Action<int>)(i => Step = i)),
            new RatingControl(Rating, (Action<double>)(v => Rating = v)),
        ]
    };
}

[Collection("GooWindow")]
public sealed class Wave2CSharpInteropTests
{
    [Fact]
    public void AllWave2WidgetsComposeImplicitlyAndInvokeCSharpCallbacks()
    {
        using var host = new Wave2HeadlessHost();
        host.Resize(800, 600, 800, 600);
        var a11y = new Wave2CaptureAccessibility();
        var cell = new CSharpWave2Cell();
        var window = new Window { Root = cell, AccessibilityAdapter = a11y };
        window.Attach(host);
        host.SetFocused(true);
        host.RenderFrame(0.016);

        Assert.True(Activate(window, host, a11y.Tree, "Run"));
        Assert.Equal(1, cell.Clicks);

        Assert.True(Activate(window, host, a11y.Tree, "Agree"));
        Assert.True(cell.Accepted);

        Assert.True(Activate(window, host, a11y.Tree, "Sync"));
        Assert.True(cell.Enabled);

        Assert.True(Activate(window, host, a11y.Tree, "Two"));
        Assert.Equal("two", cell.Radio);

        Assert.True(Activate(window, host, a11y.Tree, "Beta"));
        Assert.Equal("b", cell.Segment);

        Assert.True(Activate(window, host, a11y.Tree, "Second"));
        Assert.Equal(1, cell.Step);

        var rating = FindByName(a11y.Tree?.Root, "Rating");
        Assert.NotNull(rating);
        Assert.True(window.PerformAccessibilityAction(rating!.Id, new AccessibilityActionRequest(AccessibilityAction.Increment)));
        host.RenderFrame(0.016);
        Assert.Equal(4.0, cell.Rating);
    }

    private static bool Activate(Window window, EmbeddedWindowHost host, AccessibilityTree? tree, string name)
    {
        var node = FindByName(tree?.Root, name);
        if (node is null) return false;
        var ok = window.PerformAccessibilityAction(node.Id, new AccessibilityActionRequest(AccessibilityAction.Activate));
        host.RenderFrame(0.016);
        return ok;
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
