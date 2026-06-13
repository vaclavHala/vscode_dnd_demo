//@ts-check

const vscode = require('vscode');
/**
 * 
 * @param {vscode.ExtensionContext} context 
 */
function activate(context) {

	const someUri = vscode.Uri.joinPath(context.extensionUri, "extension.js")
	const otherUri = vscode.Uri.joinPath(context.extensionUri, "package.json")

	vscode.commands.registerCommand("webview", () => {
		const w = vscode.window.createWebviewPanel("webview", "webview", vscode.ViewColumn.Active)
		w.webview.html = webviewHtml
		w.webview.options = {
			enableScripts: true,
		}
	})

	vscode.commands.registerCommand("editor", () => {
		vscode.commands.executeCommand("vscode.openWith", someUri, "myeditor")
	})

	vscode.window.registerCustomEditorProvider("myeditor", {
		openCustomDocument(uri) {
			console.log("openCustomDocument")
			return { uri, dispose() { } }
		},
		resolveCustomEditor(doc, panel) {
			console.log("resolveCustomEditor")
			panel.webview.html = webviewHtml
			panel.webview.options = {
				enableScripts: true,
			}
		}
	})

	vscode.window.createTreeView("tree", {
		dragAndDropController: {
			handleDrag(/** @type {vscode.TreeItem[]} */ source, dataTransfer) {
				console.log("drag")
				const uri = source[0].resourceUri?.toString()
				if (uri) {
					dataTransfer.set("text/uri-list", new vscode.DataTransferItem(uri))
				}
			},
			dragMimeTypes: ["text/uri-list"],
			dropMimeTypes: [],
		},
		treeDataProvider: {
			getTreeItem(item) { return item },
			getChildren(parent) {
				if (parent) {
					return []
				} else {
					return [
						new vscode.TreeItem(someUri),
						new vscode.TreeItem(otherUri),
						new vscode.TreeItem("without resource"),
					]
				}
			}
		},
	})
}

const webviewHtml = `
	<html>
		<body>
			<pre id="output"></pre>
			<script>
				console.log("hello")

				window.addEventListener('dragover', e => {
					e.preventDefault();
					console.log("dragover")
				});

				window.addEventListener('drop', e => {
					e.preventDefault();
					console.log("drop")
					window.document.getElementById("output").textContent += 
						"dropped: "+ e.dataTransfer.getData('application/vnd.code.tree.tree') + "\\n"
				});
			</script>
		</body>
	</html>
`

function deactivate() { }

module.exports = {
	activate,
	deactivate
}
