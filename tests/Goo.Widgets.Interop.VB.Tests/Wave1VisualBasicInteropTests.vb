Imports System
Imports System.Collections.Generic
Imports Goo
Imports Goo.Embedding
Imports Goo.Widgets
Imports Xunit

Friend NotInheritable Class VbHeadlessHost
    Inherits EmbeddedWindowHost

    Protected Overrides Sub RequestFrame()
    End Sub
End Class

Friend NotInheritable Class VbCaptureAccessibility
    Implements AccessibilityAdapter

    Public Property Tree As AccessibilityTree

    Public Sub Update(nextTree As AccessibilityTree) Implements AccessibilityAdapter.Update
        Tree = nextTree
    End Sub
End Class

Friend NotInheritable Class VbWave1Cell
    Inherits Cell

    Public Property Clicks As Integer

    Protected Overrides Function Build() As Blob
        Return New Column With {
            .Gap = 8,
            .Children = New List(Of Blob) From {
                New Card With {
                    .Title = "VB Card",
                    .Content = New Badge("New", Tone.Info),
                    .OnClick = New Callback(New Action(Sub() Clicks += 1))
                },
                New Banner("VB Ready", Tone.Success),
                New ProgressBar(0.75, Tone.Info),
                New Spinner(16, "VB Loading"),
                New EmptyState("VB Empty"),
                New Kbd(Key.K, KeyModifiers.Ctrl)
            }
        }
    End Function
End Class

Public NotInheritable Class Wave1VisualBasicInteropTests
    <Fact>
    Public Sub VisualBasicCanComposeAndActivateWave1Widgets()
        Using host As New VbHeadlessHost()
            host.Resize(800, 600, 800, 600)
            Dim a11y As New VbCaptureAccessibility()
            Dim cell As New VbWave1Cell()
            Dim window As New Window With {.Root = cell, .AccessibilityAdapter = a11y}
            window.Attach(host)
            host.RenderFrame(0.016)

            Dim card = FindByName(a11y.Tree?.Root, "VB Card")
            Assert.NotNull(card)
            Assert.True(window.PerformAccessibilityAction(card.Id, New AccessibilityActionRequest(AccessibilityAction.Activate)))
            host.RenderFrame(0.016)
            Assert.Equal(1, cell.Clicks)
        End Using
    End Sub

    Private Shared Function FindByName(node As AccessibilityNode, name As String) As AccessibilityNode
        If node Is Nothing Then Return Nothing
        If node.Name = name Then Return node
        For Each child In node.Children
            Dim found = FindByName(child, name)
            If found IsNot Nothing Then Return found
        Next
        Return Nothing
    End Function
End Class
