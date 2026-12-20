using Goo;
using Goo.Embedding;
using Goo.Widgets;
using Xunit;
using Blob = Goo.Blob;

namespace Goo.Widgets.Interop.Tests;

file sealed class Wave3HeadlessHost : EmbeddedWindowHost
{
    protected override void RequestFrame() { }
}

file sealed class Wave3CaptureAccessibility : AccessibilityAdapter
{
    public AccessibilityTree? Tree { get; private set; }
    public void Update(AccessibilityTree tree) => Tree = tree;
}

file sealed class CSharpWave3Cell : Cell
{
    public string Text { get; private set; } = "hello";
    public string Notes { get; private set; } = "line 1";
    public double Number { get; private set; } = 4.0;
    public IReadOnlyList<string> Tokens { get; private set; } = ["one"];
    public string Selected { get; private set; } = "";
    public double Level { get; private set; } = 0.2;

    protected override Blob Build() => new Column
    {
        Gap = 8,
        Children =
        [
            new FormField("Field", new TextField(Text, v => Text = v, "Type")),
            new TextArea(Notes, v => Notes = v, "Notes") { Label = "C# Notes" },
            new NumberInput(Number, v => Number = v, 0.0, 20.0, 2.0) { Label = "Count" },
            new TokenInput(Tokens, v => Tokens = v, "Add") { AccessibilityName = "C# Tokens" },
            new SearchList([new SelectionItem("k1", "Item One"), new SelectionItem("k2", "Item Two")], Selected, id => Selected = id),
            new Slider(Level, v => Level = v, 0.0, 1.0) { Label = "C# Slider", Step = 0.2 },
        ]
    };
}

[Collection("GooWindow")]
public sealed class Wave3CSharpInteropTests
{
    [Fact]
    public void AllWave3WidgetsComposeImplicitlyAndInvokeCSharpCallbacks()
    {
        using var host = new Wave3HeadlessHost();
        host.Resize(800, 900, 800, 900);
        var a11y = new Wave3CaptureAccessibility();
        var cell = new CSharpWave3Cell();
        var window = new Window { Root = cell };
        AccessibilityHost.SetAdapter(window, a11y);
        window.Attach(host);
        host.SetFocused(true);
        var dt = TimeSpan.FromMilliseconds(16);
        host.RenderFrame(dt);
        host.RenderFrame(dt);

        var count = FindByName(a11y.Tree?.Root, "Count");
        Assert.NotNull(count);
        Assert.True(AccessibilityHost.PerformAction(window, count!.Id, new AccessibilityActionRequest(AccessibilityAction.Increment)));
        host.RenderFrame(dt);
        Assert.Equal(6.0, cell.Number);

        var itemTwo = FindByName(a11y.Tree?.Root, "Item Two");
        Assert.NotNull(itemTwo);
        Assert.True(AccessibilityHost.PerformAction(window, itemTwo!.Id, new AccessibilityActionRequest(AccessibilityAction.Activate)));
        host.RenderFrame(dt);
        Assert.Equal("k2", cell.Selected);

        var slider = FindByName(a11y.Tree?.Root, "C# Slider");
        Assert.NotNull(slider);
        Assert.True(AccessibilityHost.PerformAction(window, slider!.Id, new AccessibilityActionRequest(AccessibilityAction.Increment)));
        host.RenderFrame(dt);
        Assert.Equal(0.4, cell.Level, 4);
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
