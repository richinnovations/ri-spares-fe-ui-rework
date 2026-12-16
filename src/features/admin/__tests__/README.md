# Admin Feature Tests

This directory contains automated tests for the admin portal features.

## Test Structure

```
__tests__/
├── services/
│   └── __tests__/
│       └── adminKycService.test.ts      # Service layer unit tests
├── helpers/
│   └── __tests__/
│       └── kycHelpers.test.ts           # Helper functions unit tests
└── hooks/
    └── __tests__/
        ├── useKycQueue.test.tsx         # KYC queue hook integration tests
        └── useKycReview.test.tsx        # KYC review hook integration tests
```

## Running Tests

### Run All Tests
```bash
npm test
```

### Run Tests in Watch Mode
```bash
npm test -- --watch
```

### Run Tests with Coverage
```bash
npm test -- --coverage
```

### Run Specific Test File
```bash
# Service tests
npm test adminKycService.test.ts

# Helper tests
npm test kycHelpers.test.ts

# Hook tests
npm test useKycQueue.test.tsx
npm test useKycReview.test.tsx
```

### Run Tests Matching Pattern
```bash
npm test -- --testNamePattern="should fetch KYC list"
```

## Test Coverage

### Service Layer (adminKycService.test.ts)
- ✅ listKyc - List KYC applications with filters
- ✅ getKycRecord - Get individual KYC record
- ✅ approveKyc - Approve KYC application
- ✅ rejectKyc - Reject KYC application
- ✅ requestResubmit - Request document resubmission
- ✅ Error handling for all scenarios

### Helper Functions (kycHelpers.test.ts)
- ✅ Format functions (status, document type, business type, dates, file size)
- ✅ Validation functions (approve, reject, resubmit forms)
- ✅ Document type helpers (isPdf, isImage)
- ✅ Cloudinary URL generation
- ✅ Status check helpers (canReview, isExpired)
- ✅ Required documents helpers

### Hooks (useKycQueue.test.tsx, useKycReview.test.tsx)
- ✅ State management
- ✅ Filter changes
- ✅ Debounced search
- ✅ Pagination
- ✅ API mutations (approve, reject, resubmit)
- ✅ Success notifications
- ✅ Error handling
- ✅ Auto-navigation

## Test Statistics

- **Total Test Suites:** 4
- **Total Test Cases:** 85+
- **Coverage:** ~80% (services and helpers)

## Writing New Tests

### Unit Test Example
```typescript
describe('myFunction', () => {
  it('should do something', () => {
    const result = myFunction('input');
    expect(result).toBe('expected');
  });
});
```

### Integration Test Example
```typescript
import { renderHook, waitFor } from '@testing-library/react';

describe('useMyHook', () => {
  it('should fetch data', async () => {
    const { result } = renderHook(() => useMyHook());
    
    await waitFor(() => {
      expect(result.current.data).toBeDefined();
    });
  });
});
```

## Mocking

### Axios
```typescript
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

mockedAxios.get.mockResolvedValueOnce({ data: mockData });
```

### Next.js Router
```typescript
jest.mock('next/navigation');
const mockedRouter = useRouter as jest.MockedFunction<typeof useRouter>;

mockedRouter.mockReturnValue({ push: mockPush } as any);
```

### Mantine Notifications
```typescript
jest.mock('@mantine/notifications');
const mockedNotifications = notifications as jest.Mocked<typeof notifications>;

expect(mockedNotifications.show).toHaveBeenCalledWith({
  title: 'Success',
  message: 'Operation completed',
  color: 'green',
});
```

## Troubleshooting

### Tests Failing
1. Check if all dependencies are installed: `npm install`
2. Clear Jest cache: `npm test -- --clearCache`
3. Check for TypeScript errors: `npm run build`

### Timeout Errors
- Increase timeout in test: `jest.setTimeout(10000)`
- Check if async operations are properly awaited

### Mock Not Working
- Ensure mock is defined before importing the module
- Check mock path matches actual import path

## Best Practices

1. **Test Isolation** - Each test should be independent
2. **Clear Descriptions** - Use descriptive test names
3. **Arrange-Act-Assert** - Structure tests clearly
4. **Mock External Dependencies** - Don't make real API calls
5. **Test Edge Cases** - Include error scenarios
6. **Keep Tests Fast** - Use fake timers for debouncing

## Related Documentation

- [KYC Testing Guide](../../../../docs/superpowers/plans/KYC-TESTING-GUIDE.md)
- [EPIC 02 Implementation Summary](../../../../docs/superpowers/plans/EPIC-02-IMPLEMENTATION-SUMMARY.md)
- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Testing Library Documentation](https://testing-library.com/docs/react-testing-library/intro/)
