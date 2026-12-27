package com.example.zcode_mobile.update

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.example.zcode_mobile.BuildConfig
import com.example.zcode_mobile.R
import java.util.Locale

sealed interface UpdateUiState {
    data object Idle : UpdateUiState
    data object Checking : UpdateUiState
    data class Available(val release: AndroidReleaseInfo) : UpdateUiState
    data class Downloading(
        val release: AndroidReleaseInfo,
        val downloadedBytes: Long,
        val totalBytes: Long,
    ) : UpdateUiState
    data class ReadyToInstall(val release: AndroidReleaseInfo) : UpdateUiState
    data class PermissionRequired(val release: AndroidReleaseInfo) : UpdateUiState
    data class Error(val release: AndroidReleaseInfo, val message: String) : UpdateUiState
}

@Composable
fun AppUpdateDialog(
    state: UpdateUiState,
    onStartDownload: (AndroidReleaseInfo) -> Unit,
    onCancelDownload: () -> Unit,
    onInstallReady: (AndroidReleaseInfo) -> Unit,
    onGrantInstallPermission: (AndroidReleaseInfo) -> Unit,
    onSkipVersion: (AndroidReleaseInfo) -> Unit,
    onDismiss: () -> Unit,
) {
    val activeRelease = when (state) {
        is UpdateUiState.Available -> state.release
        is UpdateUiState.Downloading -> state.release
        is UpdateUiState.ReadyToInstall -> state.release
        is UpdateUiState.PermissionRequired -> state.release
        is UpdateUiState.Error -> state.release
        else -> return
    }

    val sizeMb = String.format(Locale.US, "%.1f", activeRelease.sizeBytes / (1024.0 * 1024.0))

    AlertDialog(
        onDismissRequest = {
            if (state !is UpdateUiState.Downloading) onDismiss()
        },
        title = {
            Text(
                text = when (state) {
                    is UpdateUiState.Downloading -> stringResource(R.string.update_downloading_title, activeRelease.version)
                    is UpdateUiState.ReadyToInstall -> stringResource(R.string.update_ready_title, activeRelease.version)
                    is UpdateUiState.PermissionRequired -> stringResource(R.string.update_permission_title)
                    else -> stringResource(R.string.update_available_title, activeRelease.version)
                },
            )
        },
        text = {
            Column(modifier = Modifier.fillMaxWidth()) {
                when (state) {
                    is UpdateUiState.Available -> {
                        Text(
                            text = stringResource(
                                R.string.update_available_body,
                                BuildConfig.VERSION_NAME,
                                activeRelease.version,
                                sizeMb,
                            ),
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                    is UpdateUiState.Downloading -> {
                        val ratio = if (state.totalBytes > 0L) {
                            (state.downloadedBytes.toFloat() / state.totalBytes.toFloat()).coerceIn(0f, 1f)
                        } else {
                            0f
                        }
                        val pct = (ratio * 100).toInt()
                        Text(
                            text = stringResource(R.string.update_download_progress, pct),
                            style = MaterialTheme.typography.bodyMedium,
                        )
                        Spacer(modifier = Modifier.height(10.dp))
                        LinearProgressIndicator(
                            progress = { ratio },
                            modifier = Modifier.fillMaxWidth(),
                        )
                    }
                    is UpdateUiState.ReadyToInstall -> {
                        Text(
                            text = stringResource(R.string.update_ready_body, activeRelease.version),
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                    is UpdateUiState.PermissionRequired -> {
                        Text(
                            text = stringResource(R.string.update_permission_body),
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                    is UpdateUiState.Error -> {
                        Text(
                            text = stringResource(R.string.update_failed_body, state.message),
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.error,
                        )
                    }
                    else -> Unit
                }
            }
        },
        confirmButton = {
            when (state) {
                is UpdateUiState.Available -> {
                    Button(onClick = { onStartDownload(activeRelease) }) {
                        Text(stringResource(R.string.update_download_button))
                    }
                }
                is UpdateUiState.Downloading -> {
                    TextButton(onClick = onCancelDownload) {
                        Text(stringResource(R.string.update_cancel_button))
                    }
                }
                is UpdateUiState.ReadyToInstall -> {
                    Button(onClick = { onInstallReady(activeRelease) }) {
                        Text(stringResource(R.string.update_install_button))
                    }
                }
                is UpdateUiState.PermissionRequired -> {
                    Button(onClick = { onGrantInstallPermission(activeRelease) }) {
                        Text(stringResource(R.string.update_open_settings_button))
                    }
                }
                is UpdateUiState.Error -> {
                    Button(onClick = { onStartDownload(activeRelease) }) {
                        Text(stringResource(R.string.remote_retry_button))
                    }
                }
                else -> Unit
            }
        },
        dismissButton = {
            when (state) {
                is UpdateUiState.Available -> {
                    Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        TextButton(onClick = { onSkipVersion(activeRelease) }) {
                            Text(stringResource(R.string.update_skip_button))
                        }
                        TextButton(onClick = onDismiss) {
                            Text(stringResource(R.string.update_later_button))
                        }
                    }
                }
                is UpdateUiState.Downloading -> Unit
                else -> {
                    TextButton(onClick = onDismiss) {
                        Text(stringResource(R.string.update_later_button))
                    }
                }
            }
        },
    )
}
