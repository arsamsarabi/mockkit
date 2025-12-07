/* -----------------------------------------------------------------------
  Lightweight logger utility to replace @oxfordni/helpers/debug.
  This is a framework-agnostic logger that uses the console API.
  
  The logger automatically respects the `logRequests` setting from the mock
  config store for info and warn messages. Error messages always show.
----------------------------------------------------------------------- */

import { $mockConfigState } from '../stores/config.store'

type LogLevel = 'info' | 'warn' | 'error'

/**
 * Logger configuration options.
 */
type LoggerOptions = {
	/**
	 * Optional prefix for all log messages.
	 * @default "[MSW]"
	 */
	prefix?: string

	/**
	 * Whether to enable logging.
	 * @default true
	 */
	enabled?: boolean
}

class Logger {
	private prefix: string
	private enabled: boolean

	constructor(options: LoggerOptions = {}) {
		this.prefix = options.prefix ?? '[MSW]'
		this.enabled = options.enabled ?? true
	}

	private formatMessage(
		level: LogLevel,
		message: string,
		...args: unknown[]
	): [string, ...unknown[]] {
		const prefix = `${this.prefix} ${level.toUpperCase()}`
		return [`${prefix} ${message}`, ...args]
	}

	/**
	 * Check if logging should occur based on logger enabled state and logRequests setting.
	 * Errors always show (they're critical), but info/warn respect logRequests.
	 */
	private shouldLog(level: LogLevel, bypassLogRequests: boolean = false): boolean {
		if (!this.enabled) {
			return false
		}

		if (level === 'error') {
			return true
		}

		if (bypassLogRequests) {
			return true
		}

		return $mockConfigState.get().logRequests
	}

	/**
	 * Log an info message.
	 * Respects the `logRequests` setting from the mock config store.
	 *
	 * @param message - The message to log
	 * @param args - Additional arguments to log
	 */
	info(message: string, ...args: unknown[]): void {
		if (this.shouldLog('info')) {
			console.log(...this.formatMessage('info', message, ...args))
		}
	}

	/**
	 * Log a warning message.
	 * Respects the `logRequests` setting from the mock config store.
	 *
	 * @param message - The message to log
	 * @param args - Additional arguments to log
	 */
	warn(message: string, ...args: unknown[]): void {
		if (this.shouldLog('warn')) {
			console.warn(...this.formatMessage('warn', message, ...args))
		}
	}

	/**
	 * Log an error message.
	 * Errors always show (they're critical) regardless of logRequests setting.
	 *
	 * @param message - The message to log
	 * @param args - Additional arguments to log
	 */
	error(message: string, ...args: unknown[]): void {
		if (this.shouldLog('error')) {
			console.error(...this.formatMessage('error', message, ...args))
		}
	}
}

/* -----------------------------------------------------------------------
  Default logger instance (internal use only).
  This matches the API of @oxfordni/helpers/debug for easy migration.
----------------------------------------------------------------------- */
export const logger = new Logger()
