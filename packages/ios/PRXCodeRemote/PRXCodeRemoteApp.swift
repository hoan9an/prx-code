import SwiftUI

@main
struct PRXCodeRemoteApp: App {
    @StateObject private var model = RemoteSessionModel()

    var body: some Scene {
        WindowGroup {
            ContentView()
                .environmentObject(model)
                .preferredColorScheme(.dark)
                .onOpenURL { url in
                    _ = model.open(url: url)
                }
        }
    }
}

final class RemoteSessionModel: ObservableObject {
    @Published var activeURL: URL?
    @Published var recentLinks: [String] = []
    @Published var errorMessage: String?

    init() {
        recentLinks = RecentLinksStore.read()
    }

    @discardableResult
    func open(raw: String) -> Bool {
        guard let resolved = RemoteControlUrlPolicy.resolve(raw: raw) else {
            errorMessage = NSLocalizedString("remote_url_invalid", comment: "")
            return false
        }
        return activate(resolved)
    }

    @discardableResult
    func open(url: URL) -> Bool {
        guard let resolved = RemoteControlUrlPolicy.resolve(url: url) else {
            errorMessage = NSLocalizedString("remote_url_invalid", comment: "")
            return false
        }
        return activate(resolved)
    }

    func close() {
        activeURL = nil
    }

    func clearRecent() {
        recentLinks = RecentLinksStore.clear()
    }

    private func activate(_ resolved: URL) -> Bool {
        errorMessage = nil
        recentLinks = RecentLinksStore.record(resolved.absoluteString)
        activeURL = resolved
        return true
    }
}
