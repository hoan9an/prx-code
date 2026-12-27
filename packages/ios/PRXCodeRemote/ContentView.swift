import SwiftUI

struct ContentView: View {
    @EnvironmentObject private var model: RemoteSessionModel
    @State private var urlInput = ""
    @State private var showScanner = false
    @State private var reloadToken = 0

    private let bg = Color(red: 0x11 / 255.0, green: 0x11 / 255.0, blue: 0x13 / 255.0)
    private let card = Color(red: 0x1a / 255.0, green: 0x1a / 255.0, blue: 0x1e / 255.0)
    private let gold = Color(red: 0xe5 / 255.0, green: 0xb3 / 255.0, blue: 0x59 / 255.0)
    private let fg = Color(red: 0xf4 / 255.0, green: 0xf1 / 255.0, blue: 0xea / 255.0)
    private let subtle = Color(red: 0xb8 / 255.0, green: 0xae / 255.0, blue: 0x9b / 255.0)

    var body: some View {
        Group {
            if let activeURL = model.activeURL {
                VStack(spacing: 0) {
                    HStack(spacing: 12) {
                        Text(NSLocalizedString("remote_screen_title", comment: ""))
                            .font(.headline)
                            .foregroundColor(fg)
                        Spacer()
                        Button(NSLocalizedString("remote_reload_button", comment: "")) {
                            reloadToken += 1
                        }
                        .foregroundColor(gold)
                        Button(NSLocalizedString("remote_close_button", comment: "")) {
                            model.close()
                        }
                        .foregroundColor(subtle)
                    }
                    .padding(.horizontal, 16)
                    .padding(.vertical, 10)
                    .background(card)

                    RemoteWebView(url: activeURL, reloadToken: reloadToken)
                        .ignoresSafeArea(edges: .bottom)
                }
                .background(bg)
            } else {
                NavigationStack {
                    ScrollView {
                        VStack(alignment: .leading, spacing: 20) {
                            VStack(alignment: .leading, spacing: 8) {
                                Text(NSLocalizedString("remote_launcher_title", comment: ""))
                                    .font(.largeTitle.bold())
                                    .foregroundColor(fg)
                                Text(NSLocalizedString("remote_launcher_description", comment: ""))
                                    .font(.body)
                                    .foregroundColor(subtle)
                            }
                            .padding(.top, 12)

                            Button {
                                showScanner = true
                            } label: {
                                Label(NSLocalizedString("remote_scan_button", comment: ""), systemImage: "qrcode.viewfinder")
                                    .font(.headline)
                                    .frame(maxWidth: .infinity)
                                    .padding(.vertical, 14)
                                    .background(gold)
                                    .foregroundColor(bg)
                                    .clipShape(RoundedRectangle(cornerRadius: 12))
                            }

                            VStack(alignment: .leading, spacing: 10) {
                                Text(NSLocalizedString("remote_url_label", comment: ""))
                                    .font(.subheadline.weight(.medium))
                                    .foregroundColor(subtle)
                                TextField("https://app.vibeprx.com/remote?sid=...", text: $urlInput)
                                    .textInputAutocapitalization(.never)
                                    .autocorrectionDisabled(true)
                                    .keyboardType(.URL)
                                    .padding(12)
                                    .background(card)
                                    .foregroundColor(fg)
                                    .clipShape(RoundedRectangle(cornerRadius: 10))
                                    .overlay(
                                        RoundedRectangle(cornerRadius: 10)
                                            .stroke(Color.white.opacity(0.12), lineWidth: 1)
                                    )

                                if let err = model.errorMessage {
                                    Text(err)
                                        .font(.footnote)
                                        .foregroundColor(.red)
                                }

                                Button {
                                    model.open(raw: urlInput)
                                } label: {
                                    Text(NSLocalizedString("remote_open_button", comment: ""))
                                        .font(.subheadline.weight(.semibold))
                                        .frame(maxWidth: .infinity)
                                        .padding(.vertical, 12)
                                        .background(card)
                                        .foregroundColor(fg)
                                        .clipShape(RoundedRectangle(cornerRadius: 10))
                                        .overlay(
                                            RoundedRectangle(cornerRadius: 10)
                                                .stroke(gold.opacity(0.45), lineWidth: 1)
                                        )
                                }
                            }

                            if !model.recentLinks.isEmpty {
                                VStack(alignment: .leading, spacing: 10) {
                                    HStack {
                                        Text(NSLocalizedString("remote_recent_title", comment: ""))
                                            .font(.subheadline.weight(.semibold))
                                            .foregroundColor(fg)
                                        Spacer()
                                        Button(NSLocalizedString("remote_recent_clear", comment: "")) {
                                            model.clearRecent()
                                        }
                                        .font(.footnote)
                                        .foregroundColor(subtle)
                                    }

                                    ForEach(model.recentLinks, id: \.self) { link in
                                        Button {
                                            model.open(raw: link)
                                        } label: {
                                            Text(link)
                                                .font(.caption.monospaced())
                                                .lineLimit(2)
                                                .frame(maxWidth: .infinity, alignment: .leading)
                                                .padding(12)
                                                .background(card)
                                                .foregroundColor(subtle)
                                                .clipShape(RoundedRectangle(cornerRadius: 10))
                                        }
                                    }
                                }
                            }
                        }
                        .padding(20)
                    }
                    .background(bg.ignoresSafeArea())
                    .sheet(isPresented: $showScanner) {
                        QRScannerSheet { code in
                            showScanner = false
                            if !model.open(raw: code) {
                                model.errorMessage = NSLocalizedString("remote_scan_invalid", comment: "")
                            }
                        }
                    }
                }
            }
        }
    }
}
