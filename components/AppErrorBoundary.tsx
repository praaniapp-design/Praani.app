import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { HomeFonts } from '../constants/HomeTypography'
import YogaTheme from '../constants/YogaTheme'
import { reportError } from '../services/monitoring/reportError'

type Props = {
  children: ReactNode
  /** Optional secondary action (e.g. leave a crashed session screen). */
  onLeave?: () => void
  leaveLabel?: string
}
type State = { hasError: boolean; message: string }

export class AppErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Something went wrong' }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (__DEV__) {
      console.error('[AppErrorBoundary]', error, info.componentStack)
    }
    void reportError({
      errorType: 'crash',
      message: error?.message || String(error),
      context: {
        componentStack: info.componentStack?.slice(0, 1500) ?? null,
        name: error?.name ?? null,
      },
    })
  }

  private handleReset = () => {
    this.setState({ hasError: false, message: '' })
  }

  private handleLeave = () => {
    this.setState({ hasError: false, message: '' })
    this.props.onLeave?.()
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.root} accessibilityRole="alert">
          <Text style={styles.title}>Something went wrong</Text>
          <Text style={styles.body}>
            The app ran into an unexpected problem. You can try again — your progress on this device
            is still saved.
          </Text>
          {__DEV__ && this.state.message ? (
            <Text style={styles.dev}>{this.state.message}</Text>
          ) : null}
          <TouchableOpacity
            style={styles.btn}
            onPress={this.handleReset}
            accessibilityRole="button"
            accessibilityLabel="Try again"
          >
            <Text style={styles.btnText}>Try again</Text>
          </TouchableOpacity>
          {this.props.onLeave ? (
            <TouchableOpacity
              style={styles.leaveBtn}
              onPress={this.handleLeave}
              accessibilityRole="button"
              accessibilityLabel={this.props.leaveLabel ?? 'Go back'}
            >
              <Text style={styles.leaveBtnText}>{this.props.leaveLabel ?? 'Go back'}</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      )
    }

    return this.props.children
  }
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: YogaTheme.canvas,
  },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 22,
    color: YogaTheme.text,
    marginBottom: 12,
    textAlign: 'center',
  },
  body: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: YogaTheme.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  dev: {
    fontFamily: HomeFonts.regular,
    fontSize: 14,
    color: YogaTheme.textMuted,
    marginBottom: 16,
    textAlign: 'center',
  },
  btn: {
    backgroundColor: YogaTheme.accent,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: YogaTheme.radius.pill,
    minHeight: 48,
    justifyContent: 'center',
  },
  btnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: '#0B1411',
  },
  leaveBtn: {
    marginTop: 16,
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  leaveBtnText: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: YogaTheme.textSecondary,
    textAlign: 'center',
  },
})
