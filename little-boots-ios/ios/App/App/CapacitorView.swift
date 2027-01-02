import SwiftUI
import Capacitor

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        TrailViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

final class TrailViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        // Swipe from the left edge to go back, like any other iPhone app
        webView?.allowsBackForwardNavigationGestures = true

        #if DEBUG
        // Lets the automated test open a screen. Left out of App Store builds
        if let script = ProcessInfo.processInfo.environment["LB_TEST_JS"] {
            DispatchQueue.main.asyncAfter(deadline: .now() + 4) { [weak self] in
                self?.webView?.evaluateJavaScript(script)
            }
        }
        #endif
    }
}
