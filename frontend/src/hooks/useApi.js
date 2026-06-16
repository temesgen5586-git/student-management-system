/**
 * useApi - API request hook with loading and error state management.
 * Provides a unified way to make API calls with built-in loading, error, and success handling.
 * - Manages loading state during requests
 * - Handles errors with automatic toast notifications
 * - Supports request cancellation
 * - Retry logic for failed requests
 * - Cache support for GET requests (optional)
 */
import { useState, useCallback, useRef, useEffect } from 'react';
import toast from 'react-hot-toast';

// Simple in-memory cache for GET requests
const cache = new Map();

export const useApi = (options = {}) => {
  const {
    showSuccessToast = true,
    showErrorToast = true,
    successMessage = 'Operation completed successfully',
    errorMessage = 'Something went wrong',
    cacheDuration = 0, // 0 = no caching, in milliseconds
    retries = 0,
    retryDelay = 1000,
  } = options;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);
  const abortControllerRef = useRef(null);
  const retryCountRef = useRef(0);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  /**
   * Execute an API request with built-in state management
   * @param {Function} apiCall - The API function to call (returns a promise)
   * @param {object} params - Parameters for the API call
   * @param {boolean} skipCache - Force skip cache
   * @returns {Promise<any>}
   */
  const execute = useCallback(
    async (apiCall, params = {}, skipCache = false) => {
      // Generate cache key based on function name and params
      const cacheKey = `${apiCall.name}-${JSON.stringify(params)}`;

      // Check cache for GET-like requests
      if (!skipCache && cacheDuration > 0 && cache.has(cacheKey)) {
        const cached = cache.get(cacheKey);
        if (Date.now() - cached.timestamp < cacheDuration) {
          setData(cached.data);
          return cached.data;
        } else {
          cache.delete(cacheKey);
        }
      }

      // Cancel previous request if any
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      const abortController = new AbortController();
      abortControllerRef.current = abortController;

      setLoading(true);
      setError(null);

      try {
        const result = await apiCall(params, { signal: abortController.signal });
        setData(result);
        setError(null);

        // Cache the result if caching is enabled
        if (cacheDuration > 0) {
          cache.set(cacheKey, {
            data: result,
            timestamp: Date.now(),
          });
        }

        if (showSuccessToast) {
          toast.success(successMessage);
        }

        return result;
      } catch (err) {
        // Don't show error for aborted requests
        if (err.name === 'AbortError' || err.code === 'ERR_CANCELED') {
          return null;
        }

        // Retry logic
        if (retries > 0 && retryCountRef.current < retries) {
          retryCountRef.current++;
          await new Promise((resolve) => setTimeout(resolve, retryDelay));
          return execute(apiCall, params, skipCache);
        }

        retryCountRef.current = 0;
        setError(err);
        setData(null);

        if (showErrorToast) {
          const message = err.response?.data?.message || err.message || errorMessage;
          toast.error(message);
        }

        throw err;
      } finally {
        setLoading(false);
        retryCountRef.current = 0;
        if (abortControllerRef.current === abortController) {
          abortControllerRef.current = null;
        }
      }
    },
    [showSuccessToast, showErrorToast, successMessage, errorMessage, cacheDuration, retries, retryDelay]
  );

  /**
   * Reset the state (clear data and error)
   */
  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  /**
   * Clear the cache
   * @param {string} key - Optional specific key to clear, clears all if not provided
   */
  const clearCache = useCallback((key) => {
    if (key) {
      cache.delete(key);
    } else {
      cache.clear();
    }
  }, []);

  return {
    loading,
    error,
    data,
    execute,
    reset,
    clearCache,
    setData,
  };
};

export default useApi;