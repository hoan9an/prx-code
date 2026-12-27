import Foundation

enum RemoteControlUrlPolicy {
    static let defaultRemoteURL = "https://app.vibeprx.com/remote"
    private static let allowedHosts: Set<String> = ["app.vibeprx.com", "vibeprx.com"]
    private static let customScheme = "prxcode"
    private static let customHost = "remote"

    static func resolve(raw: String) -> URL? {
        let trimmed = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty, let url = URL(string: trimmed) else {
            return nil
        }
        return resolve(url: url)
    }

    static func resolve(url: URL) -> URL? {
        let scheme = url.scheme?.lowercased()
        let host = url.host?.lowercased() ?? ""

        if scheme == customScheme && host == customHost {
            guard var base = URLComponents(string: defaultRemoteURL) else { return nil }
            let incoming = URLComponents(url: url, resolvingAgainstBaseURL: false)
            base.query = incoming?.query
            base.fragment = incoming?.fragment
            return base.url
        }

        return isAllowedRemoteURL(url) ? url : nil
    }

    static func isAllowedRemoteURL(_ url: URL) -> Bool {
        let scheme = url.scheme?.lowercased() ?? ""
        let host = url.host?.lowercased() ?? ""
        let path = url.path

        guard path.hasPrefix("/remote") else {
            return false
        }

        if scheme == "https" && allowedHosts.contains(host) {
            return true
        }

        #if DEBUG
        if (scheme == "http" || scheme == "https") && isDebugHost(host) {
            return true
        }
        #endif

        return false
    }

    #if DEBUG
    private static func isDebugHost(_ host: String) -> Bool {
        if host == "localhost" || host == "127.0.0.1" || host.hasSuffix(".local") {
            return true
        }
        if host.hasPrefix("192.168.") || host.hasPrefix("10.") {
            return true
        }
        return host.range(of: #"^172\.(1[6-9]|2\d|3[0-1])\."#, options: .regularExpression) != nil
    }
    #endif
}

enum RecentLinksStore {
    private static let key = "prx_code_remote_recent_links"
    private static let maxEntries = 8

    static func read() -> [String] {
        UserDefaults.standard.stringArray(forKey: key) ?? []
    }

    @discardableResult
    static func record(_ urlString: String) -> [String] {
        var next = read().filter { $0 != urlString }
        next.insert(urlString, at: 0)
        if next.count > maxEntries {
            next = Array(next.prefix(maxEntries))
        }
        UserDefaults.standard.set(next, forKey: key)
        return next
    }

    @discardableResult
    static func clear() -> [String] {
        UserDefaults.standard.removeObject(forKey: key)
        return []
    }
}
