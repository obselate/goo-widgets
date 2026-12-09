package Goo.Widgets.Tests

import Goo
import Goo.Widgets
import System
import System.Collections.Generic
import System.IO
import System.Linq
import System.Reflection
import PEReaderExtensions = System.Reflection.Metadata.PEReaderExtensions
import System.Reflection.PortableExecutable
import System.Text
import System.Xml.Linq
import Xunit

public open class PublicApiContractTests {
    @Fact
    public func AssemblyHasSingleNamespaceZeroProgramTypesAndZeroPublicFields() {
        let assembly = typeof(Card).Assembly
        let exported = assembly.GetExportedTypes().OrderBy(t -> t.FullName, StringComparer.Ordinal).ToArray()
        Assert.NotEmpty(exported)
        for type in exported {
            Assert.False(type.Name == "<Program>", "Exported unspeakable <Program> type: ${type.FullName}")
            Assert.Equal("Goo.Widgets", type.Namespace)
            if !type.IsEnum {
                let publicFields = type.GetFields(
                    BindingFlags.Public | BindingFlags.Instance | BindingFlags.Static | BindingFlags.DeclaredOnly
                )
                Assert.Empty(publicFields)
            }
        }
    }

    @Fact
    public func EveryWidgetStructHasDefaultCtorBuildAndInStructImplicitBlobConversion() {
        let assembly = typeof(Card).Assembly
        let widgetTypes = assembly
            .GetExportedTypes()
            .Where(
            t -> t.IsValueType && !t.IsEnum && t.GetMethod(
                "Build",
                BindingFlags.Public | BindingFlags.Instance,
                nil,
                Type.EmptyTypes,
                nil
            ) != nil
        )
            .OrderBy(t -> t.FullName, StringComparer.Ordinal)
            .ToArray()
        Assert.NotEmpty(widgetTypes)
        for type in widgetTypes {
            let closed = if type.IsGenericTypeDefinition {
                let typeArgs = Enumerable.Repeat(typeof(string), type.GetGenericArguments().Length).ToArray()
                type.MakeGenericType(typeArgs)
            } else {
                type
            }
            let build = closed.GetMethod(
                "Build",
                BindingFlags.Public | BindingFlags.Instance,
                nil,
                Type.EmptyTypes,
                nil
            )!!
            Assert.True(typeof(Blob).IsAssignableFrom(build.ReturnType), "${closed.Name}.Build must return Blob.")
            let implicitOp = closed.GetMethod(
                "op_Implicit",
                BindingFlags.Public | BindingFlags.Static,
                nil,
                []Type{closed},
                nil
            )
            Assert.NotNull(implicitOp)
            Assert.Equal(typeof(Blob), implicitOp!!.ReturnType)
            let instance = Activator.CreateInstance(closed)
            Assert.NotNull(instance)
        }
    }

    @Fact
    public func XmlDocumentationCoversAllPublicTypesAndMembers() {
        let dllPath = typeof(Card).Assembly.Location
        let xmlPath = Path.ChangeExtension(dllPath, ".xml")
        Assert.True(File.Exists(xmlPath), "Missing XML documentation at $xmlPath")
        let doc = XDocument.Load(xmlPath)
        let summaries = HashSet[string](StringComparer.Ordinal)
        for member in doc.Descendants("member") {
            if let name = member.Attribute("name")?.Value {
                let summary = member.Element("summary")?.Value?.Trim() ?? ""
                if !String.IsNullOrWhiteSpace(summary) {
                    summaries.Add(name)
                }
            }
        }
        let missing = List[string]()
        let flags = BindingFlags.Public | BindingFlags.Instance | BindingFlags.Static | BindingFlags.DeclaredOnly
        for type in typeof(Card).Assembly.GetExportedTypes().OrderBy(t -> t.FullName, StringComparer.Ordinal) {
            let typeId = "T:" + type.FullName!!
            if !summaries.Contains(typeId) {
                missing.Add(typeId)
            }
            if type.IsEnum {
                for field in type.GetFields(BindingFlags.Public | BindingFlags.Static) {
                    let fieldId = "F:${type.FullName}.${field.Name}"
                    if !summaries.Contains(fieldId) {
                        missing.Add(fieldId)
                    }
                }
                continue
            }
            for propInfo in type.GetProperties(flags) {
                let propId = "P:${type.FullName}.${propInfo.Name}"
                if !summaries.Contains(propId) {
                    missing.Add(propId)
                }
            }
        }
        Assert.Empty(missing)
    }

    @Fact
    public func MultiTargetMetadataMatchesAcrossNet10AndNet11() {
        let repoRoot = findRepoRoot()
        let config = typeof(Card)
            .Assembly
            .Location
            .Contains("${Path.DirectorySeparatorChar}Release${Path.DirectorySeparatorChar}") ? "Release" : "Debug"
        let net10 = Path.Combine(repoRoot, "src/Goo.Widgets/bin", config, "net10.0/Goo.Widgets.dll")
        let net11 = Path.Combine(repoRoot, "src/Goo.Widgets/bin", config, "net11.0/Goo.Widgets.dll")
        if !File.Exists(net10) || !File.Exists(net11) {
            return
        }
        Assert.Equal(describeMetadataSurface(net10), describeMetadataSurface(net11))
    }

    @Fact
    public func PublicApiMatchesApprovedBaseline() {
        let actual = String.Join('\n', describeMetadataSurface(typeof(Card).Assembly.Location)) + "\n"
        let sourceBaseline = Path.Combine(findRepoRoot(), "tests/Goo.Widgets.Tests/PublicApi.approved.txt")
        if Environment.GetEnvironmentVariable("GOO_WIDGETS_UPDATE_API") == "1" {
            File.WriteAllText(sourceBaseline, actual, UTF8Encoding(false))
            return
        }
        Assert.True(File.Exists(sourceBaseline), "Missing PublicApi.approved.txt at $sourceBaseline")
        let approved = File.ReadAllText(sourceBaseline)
        Assert.Equal(approved, actual)
    }

    shared {
        private func findRepoRoot() string {
            var dir = DirectoryInfo(AppContext.BaseDirectory)
            while !File.Exists(Path.Combine(dir.FullName, "Goo.Widgets.slnx")) {
                dir = dir.Parent ?? throw DirectoryNotFoundException("Goo.Widgets.slnx not found.")
            }
            return dir.FullName
        }

        private func describeMetadataSurface(assemblyPath string)[]string {
            let entries = List[string]()
            using let stream = File.OpenRead(assemblyPath)
            using let pe = PEReader(stream)
            let metadata = PEReaderExtensions.GetMetadataReader(pe)
            for handle in metadata.TypeDefinitions {
                let type = metadata.GetTypeDefinition(handle)
                let vis = type.Attributes & TypeAttributes.VisibilityMask
                if vis != TypeAttributes.Public {
                    continue
                }
                let fullName = "${metadata.GetString(type.Namespace)}.${metadata.GetString(type.Name)}"
                entries.Add("type|$fullName")
                for methodHandle in type.GetMethods() {
                    let method = metadata.GetMethodDefinition(methodHandle)
                    let access = method.Attributes & MethodAttributes.MemberAccessMask
                    if access == MethodAttributes.Public {
                        let name = metadata.GetString(method.Name)
                        let sig = Convert.ToHexString(metadata.GetBlobBytes(method.Signature))
                        entries.Add("method|$fullName|$name|${method.GetParameters().Count}|$sig")
                    }
                }
                for fieldHandle in type.GetFields() {
                    let field = metadata.GetFieldDefinition(fieldHandle)
                    let access = field.Attributes & FieldAttributes.FieldAccessMask
                    if access == FieldAttributes.Public {
                        entries.Add("field|$fullName|${metadata.GetString(field.Name)}")
                    }
                }
                for propHandle in type.GetProperties() {
                    let propDef = metadata.GetPropertyDefinition(propHandle)
                    entries.Add("property|$fullName|${metadata.GetString(propDef.Name)}")
                }
            }
            return entries.OrderBy(e -> e, StringComparer.Ordinal).ToArray()
        }
    }
}
