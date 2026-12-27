var __defProp = Object.defineProperty;
var __export = (target, all2) => {
  for (var name in all2)
    __defProp(target, name, { get: all2[name], enumerable: true });
};

// server/src/index.ts
import * as http from "node:http";
import * as https from "node:https";
import * as fs3 from "node:fs";
import * as path3 from "node:path";
import { fileURLToPath } from "node:url";

// ../../../../opt/npm-tools/node_modules/zod/v3/external.js
var external_exports = {};
__export(external_exports, {
  BRAND: () => BRAND,
  DIRTY: () => DIRTY,
  EMPTY_PATH: () => EMPTY_PATH,
  INVALID: () => INVALID,
  NEVER: () => NEVER,
  OK: () => OK,
  ParseStatus: () => ParseStatus,
  Schema: () => ZodType,
  ZodAny: () => ZodAny,
  ZodArray: () => ZodArray,
  ZodBigInt: () => ZodBigInt,
  ZodBoolean: () => ZodBoolean,
  ZodBranded: () => ZodBranded,
  ZodCatch: () => ZodCatch,
  ZodDate: () => ZodDate,
  ZodDefault: () => ZodDefault,
  ZodDiscriminatedUnion: () => ZodDiscriminatedUnion,
  ZodEffects: () => ZodEffects,
  ZodEnum: () => ZodEnum,
  ZodError: () => ZodError,
  ZodFirstPartyTypeKind: () => ZodFirstPartyTypeKind,
  ZodFunction: () => ZodFunction,
  ZodIntersection: () => ZodIntersection,
  ZodIssueCode: () => ZodIssueCode,
  ZodLazy: () => ZodLazy,
  ZodLiteral: () => ZodLiteral,
  ZodMap: () => ZodMap,
  ZodNaN: () => ZodNaN,
  ZodNativeEnum: () => ZodNativeEnum,
  ZodNever: () => ZodNever,
  ZodNull: () => ZodNull,
  ZodNullable: () => ZodNullable,
  ZodNumber: () => ZodNumber,
  ZodObject: () => ZodObject,
  ZodOptional: () => ZodOptional,
  ZodParsedType: () => ZodParsedType,
  ZodPipeline: () => ZodPipeline,
  ZodPromise: () => ZodPromise,
  ZodReadonly: () => ZodReadonly,
  ZodRecord: () => ZodRecord,
  ZodSchema: () => ZodType,
  ZodSet: () => ZodSet,
  ZodString: () => ZodString,
  ZodSymbol: () => ZodSymbol,
  ZodTransformer: () => ZodEffects,
  ZodTuple: () => ZodTuple,
  ZodType: () => ZodType,
  ZodUndefined: () => ZodUndefined,
  ZodUnion: () => ZodUnion,
  ZodUnknown: () => ZodUnknown,
  ZodVoid: () => ZodVoid,
  addIssueToContext: () => addIssueToContext,
  any: () => anyType,
  array: () => arrayType,
  bigint: () => bigIntType,
  boolean: () => booleanType,
  coerce: () => coerce,
  custom: () => custom,
  date: () => dateType,
  datetimeRegex: () => datetimeRegex,
  defaultErrorMap: () => en_default,
  discriminatedUnion: () => discriminatedUnionType,
  effect: () => effectsType,
  enum: () => enumType,
  function: () => functionType,
  getErrorMap: () => getErrorMap,
  getParsedType: () => getParsedType,
  instanceof: () => instanceOfType,
  intersection: () => intersectionType,
  isAborted: () => isAborted,
  isAsync: () => isAsync,
  isDirty: () => isDirty,
  isValid: () => isValid,
  late: () => late,
  lazy: () => lazyType,
  literal: () => literalType,
  makeIssue: () => makeIssue,
  map: () => mapType,
  nan: () => nanType,
  nativeEnum: () => nativeEnumType,
  never: () => neverType,
  null: () => nullType,
  nullable: () => nullableType,
  number: () => numberType,
  object: () => objectType,
  objectUtil: () => objectUtil,
  oboolean: () => oboolean,
  onumber: () => onumber,
  optional: () => optionalType,
  ostring: () => ostring,
  pipeline: () => pipelineType,
  preprocess: () => preprocessType,
  promise: () => promiseType,
  quotelessJson: () => quotelessJson,
  record: () => recordType,
  set: () => setType,
  setErrorMap: () => setErrorMap,
  strictObject: () => strictObjectType,
  string: () => stringType,
  symbol: () => symbolType,
  transformer: () => effectsType,
  tuple: () => tupleType,
  undefined: () => undefinedType,
  union: () => unionType,
  unknown: () => unknownType,
  util: () => util,
  void: () => voidType
});

// ../../../../opt/npm-tools/node_modules/zod/v3/helpers/util.js
var util;
(function(util2) {
  util2.assertEqual = (_) => {
  };
  function assertIs(_arg) {
  }
  util2.assertIs = assertIs;
  function assertNever(_x) {
    throw new Error();
  }
  util2.assertNever = assertNever;
  util2.arrayToEnum = (items) => {
    const obj = {};
    for (const item of items) {
      obj[item] = item;
    }
    return obj;
  };
  util2.getValidEnumValues = (obj) => {
    const validKeys = util2.objectKeys(obj).filter((k) => typeof obj[obj[k]] !== "number");
    const filtered = {};
    for (const k of validKeys) {
      filtered[k] = obj[k];
    }
    return util2.objectValues(filtered);
  };
  util2.objectValues = (obj) => {
    return util2.objectKeys(obj).map(function(e) {
      return obj[e];
    });
  };
  util2.objectKeys = typeof Object.keys === "function" ? (obj) => Object.keys(obj) : (object) => {
    const keys = [];
    for (const key in object) {
      if (Object.prototype.hasOwnProperty.call(object, key)) {
        keys.push(key);
      }
    }
    return keys;
  };
  util2.find = (arr, checker) => {
    for (const item of arr) {
      if (checker(item))
        return item;
    }
    return void 0;
  };
  util2.isInteger = typeof Number.isInteger === "function" ? (val) => Number.isInteger(val) : (val) => typeof val === "number" && Number.isFinite(val) && Math.floor(val) === val;
  function joinValues(array, separator = " | ") {
    return array.map((val) => typeof val === "string" ? `'${val}'` : val).join(separator);
  }
  util2.joinValues = joinValues;
  util2.jsonStringifyReplacer = (_, value) => {
    if (typeof value === "bigint") {
      return value.toString();
    }
    return value;
  };
})(util || (util = {}));
var objectUtil;
(function(objectUtil2) {
  objectUtil2.mergeShapes = (first, second) => {
    return {
      ...first,
      ...second
      // second overwrites first
    };
  };
})(objectUtil || (objectUtil = {}));
var ZodParsedType = util.arrayToEnum([
  "string",
  "nan",
  "number",
  "integer",
  "float",
  "boolean",
  "date",
  "bigint",
  "symbol",
  "function",
  "undefined",
  "null",
  "array",
  "object",
  "unknown",
  "promise",
  "void",
  "never",
  "map",
  "set"
]);
var getParsedType = (data) => {
  const t = typeof data;
  switch (t) {
    case "undefined":
      return ZodParsedType.undefined;
    case "string":
      return ZodParsedType.string;
    case "number":
      return Number.isNaN(data) ? ZodParsedType.nan : ZodParsedType.number;
    case "boolean":
      return ZodParsedType.boolean;
    case "function":
      return ZodParsedType.function;
    case "bigint":
      return ZodParsedType.bigint;
    case "symbol":
      return ZodParsedType.symbol;
    case "object":
      if (Array.isArray(data)) {
        return ZodParsedType.array;
      }
      if (data === null) {
        return ZodParsedType.null;
      }
      if (data.then && typeof data.then === "function" && data.catch && typeof data.catch === "function") {
        return ZodParsedType.promise;
      }
      if (typeof Map !== "undefined" && data instanceof Map) {
        return ZodParsedType.map;
      }
      if (typeof Set !== "undefined" && data instanceof Set) {
        return ZodParsedType.set;
      }
      if (typeof Date !== "undefined" && data instanceof Date) {
        return ZodParsedType.date;
      }
      return ZodParsedType.object;
    default:
      return ZodParsedType.unknown;
  }
};

// ../../../../opt/npm-tools/node_modules/zod/v3/ZodError.js
var ZodIssueCode = util.arrayToEnum([
  "invalid_type",
  "invalid_literal",
  "custom",
  "invalid_union",
  "invalid_union_discriminator",
  "invalid_enum_value",
  "unrecognized_keys",
  "invalid_arguments",
  "invalid_return_type",
  "invalid_date",
  "invalid_string",
  "too_small",
  "too_big",
  "invalid_intersection_types",
  "not_multiple_of",
  "not_finite"
]);
var quotelessJson = (obj) => {
  const json = JSON.stringify(obj, null, 2);
  return json.replace(/"([^"]+)":/g, "$1:");
};
var ZodError = class _ZodError extends Error {
  get errors() {
    return this.issues;
  }
  constructor(issues) {
    super();
    this.issues = [];
    this.addIssue = (sub) => {
      this.issues = [...this.issues, sub];
    };
    this.addIssues = (subs = []) => {
      this.issues = [...this.issues, ...subs];
    };
    const actualProto = new.target.prototype;
    if (Object.setPrototypeOf) {
      Object.setPrototypeOf(this, actualProto);
    } else {
      this.__proto__ = actualProto;
    }
    this.name = "ZodError";
    this.issues = issues;
  }
  format(_mapper) {
    const mapper = _mapper || function(issue) {
      return issue.message;
    };
    const fieldErrors = { _errors: [] };
    const processError = (error) => {
      for (const issue of error.issues) {
        if (issue.code === "invalid_union") {
          issue.unionErrors.map(processError);
        } else if (issue.code === "invalid_return_type") {
          processError(issue.returnTypeError);
        } else if (issue.code === "invalid_arguments") {
          processError(issue.argumentsError);
        } else if (issue.path.length === 0) {
          fieldErrors._errors.push(mapper(issue));
        } else {
          let curr = fieldErrors;
          let i = 0;
          while (i < issue.path.length) {
            const el = issue.path[i];
            const terminal = i === issue.path.length - 1;
            if (!terminal) {
              curr[el] = curr[el] || { _errors: [] };
            } else {
              curr[el] = curr[el] || { _errors: [] };
              curr[el]._errors.push(mapper(issue));
            }
            curr = curr[el];
            i++;
          }
        }
      }
    };
    processError(this);
    return fieldErrors;
  }
  static assert(value) {
    if (!(value instanceof _ZodError)) {
      throw new Error(`Not a ZodError: ${value}`);
    }
  }
  toString() {
    return this.message;
  }
  get message() {
    return JSON.stringify(this.issues, util.jsonStringifyReplacer, 2);
  }
  get isEmpty() {
    return this.issues.length === 0;
  }
  flatten(mapper = (issue) => issue.message) {
    const fieldErrors = {};
    const formErrors = [];
    for (const sub of this.issues) {
      if (sub.path.length > 0) {
        const firstEl = sub.path[0];
        fieldErrors[firstEl] = fieldErrors[firstEl] || [];
        fieldErrors[firstEl].push(mapper(sub));
      } else {
        formErrors.push(mapper(sub));
      }
    }
    return { formErrors, fieldErrors };
  }
  get formErrors() {
    return this.flatten();
  }
};
ZodError.create = (issues) => {
  const error = new ZodError(issues);
  return error;
};

// ../../../../opt/npm-tools/node_modules/zod/v3/locales/en.js
var errorMap = (issue, _ctx) => {
  let message;
  switch (issue.code) {
    case ZodIssueCode.invalid_type:
      if (issue.received === ZodParsedType.undefined) {
        message = "Required";
      } else {
        message = `Expected ${issue.expected}, received ${issue.received}`;
      }
      break;
    case ZodIssueCode.invalid_literal:
      message = `Invalid literal value, expected ${JSON.stringify(issue.expected, util.jsonStringifyReplacer)}`;
      break;
    case ZodIssueCode.unrecognized_keys:
      message = `Unrecognized key(s) in object: ${util.joinValues(issue.keys, ", ")}`;
      break;
    case ZodIssueCode.invalid_union:
      message = `Invalid input`;
      break;
    case ZodIssueCode.invalid_union_discriminator:
      message = `Invalid discriminator value. Expected ${util.joinValues(issue.options)}`;
      break;
    case ZodIssueCode.invalid_enum_value:
      message = `Invalid enum value. Expected ${util.joinValues(issue.options)}, received '${issue.received}'`;
      break;
    case ZodIssueCode.invalid_arguments:
      message = `Invalid function arguments`;
      break;
    case ZodIssueCode.invalid_return_type:
      message = `Invalid function return type`;
      break;
    case ZodIssueCode.invalid_date:
      message = `Invalid date`;
      break;
    case ZodIssueCode.invalid_string:
      if (typeof issue.validation === "object") {
        if ("includes" in issue.validation) {
          message = `Invalid input: must include "${issue.validation.includes}"`;
          if (typeof issue.validation.position === "number") {
            message = `${message} at one or more positions greater than or equal to ${issue.validation.position}`;
          }
        } else if ("startsWith" in issue.validation) {
          message = `Invalid input: must start with "${issue.validation.startsWith}"`;
        } else if ("endsWith" in issue.validation) {
          message = `Invalid input: must end with "${issue.validation.endsWith}"`;
        } else {
          util.assertNever(issue.validation);
        }
      } else if (issue.validation !== "regex") {
        message = `Invalid ${issue.validation}`;
      } else {
        message = "Invalid";
      }
      break;
    case ZodIssueCode.too_small:
      if (issue.type === "array")
        message = `Array must contain ${issue.exact ? "exactly" : issue.inclusive ? `at least` : `more than`} ${issue.minimum} element(s)`;
      else if (issue.type === "string")
        message = `String must contain ${issue.exact ? "exactly" : issue.inclusive ? `at least` : `over`} ${issue.minimum} character(s)`;
      else if (issue.type === "number")
        message = `Number must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${issue.minimum}`;
      else if (issue.type === "bigint")
        message = `Number must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${issue.minimum}`;
      else if (issue.type === "date")
        message = `Date must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${new Date(Number(issue.minimum))}`;
      else
        message = "Invalid input";
      break;
    case ZodIssueCode.too_big:
      if (issue.type === "array")
        message = `Array must contain ${issue.exact ? `exactly` : issue.inclusive ? `at most` : `less than`} ${issue.maximum} element(s)`;
      else if (issue.type === "string")
        message = `String must contain ${issue.exact ? `exactly` : issue.inclusive ? `at most` : `under`} ${issue.maximum} character(s)`;
      else if (issue.type === "number")
        message = `Number must be ${issue.exact ? `exactly` : issue.inclusive ? `less than or equal to` : `less than`} ${issue.maximum}`;
      else if (issue.type === "bigint")
        message = `BigInt must be ${issue.exact ? `exactly` : issue.inclusive ? `less than or equal to` : `less than`} ${issue.maximum}`;
      else if (issue.type === "date")
        message = `Date must be ${issue.exact ? `exactly` : issue.inclusive ? `smaller than or equal to` : `smaller than`} ${new Date(Number(issue.maximum))}`;
      else
        message = "Invalid input";
      break;
    case ZodIssueCode.custom:
      message = `Invalid input`;
      break;
    case ZodIssueCode.invalid_intersection_types:
      message = `Intersection results could not be merged`;
      break;
    case ZodIssueCode.not_multiple_of:
      message = `Number must be a multiple of ${issue.multipleOf}`;
      break;
    case ZodIssueCode.not_finite:
      message = "Number must be finite";
      break;
    default:
      message = _ctx.defaultError;
      util.assertNever(issue);
  }
  return { message };
};
var en_default = errorMap;

// ../../../../opt/npm-tools/node_modules/zod/v3/errors.js
var overrideErrorMap = en_default;
function setErrorMap(map) {
  overrideErrorMap = map;
}
function getErrorMap() {
  return overrideErrorMap;
}

// ../../../../opt/npm-tools/node_modules/zod/v3/helpers/parseUtil.js
var makeIssue = (params) => {
  const { data, path: path4, errorMaps, issueData } = params;
  const fullPath = [...path4, ...issueData.path || []];
  const fullIssue = {
    ...issueData,
    path: fullPath
  };
  if (issueData.message !== void 0) {
    return {
      ...issueData,
      path: fullPath,
      message: issueData.message
    };
  }
  let errorMessage = "";
  const maps = errorMaps.filter((m) => !!m).slice().reverse();
  for (const map of maps) {
    errorMessage = map(fullIssue, { data, defaultError: errorMessage }).message;
  }
  return {
    ...issueData,
    path: fullPath,
    message: errorMessage
  };
};
var EMPTY_PATH = [];
function addIssueToContext(ctx, issueData) {
  const overrideMap = getErrorMap();
  const issue = makeIssue({
    issueData,
    data: ctx.data,
    path: ctx.path,
    errorMaps: [
      ctx.common.contextualErrorMap,
      // contextual error map is first priority
      ctx.schemaErrorMap,
      // then schema-bound map if available
      overrideMap,
      // then global override map
      overrideMap === en_default ? void 0 : en_default
      // then global default map
    ].filter((x) => !!x)
  });
  ctx.common.issues.push(issue);
}
var ParseStatus = class _ParseStatus {
  constructor() {
    this.value = "valid";
  }
  dirty() {
    if (this.value === "valid")
      this.value = "dirty";
  }
  abort() {
    if (this.value !== "aborted")
      this.value = "aborted";
  }
  static mergeArray(status, results) {
    const arrayValue = [];
    for (const s of results) {
      if (s.status === "aborted")
        return INVALID;
      if (s.status === "dirty")
        status.dirty();
      arrayValue.push(s.value);
    }
    return { status: status.value, value: arrayValue };
  }
  static async mergeObjectAsync(status, pairs) {
    const syncPairs = [];
    for (const pair of pairs) {
      const key = await pair.key;
      const value = await pair.value;
      syncPairs.push({
        key,
        value
      });
    }
    return _ParseStatus.mergeObjectSync(status, syncPairs);
  }
  static mergeObjectSync(status, pairs) {
    const finalObject = {};
    for (const pair of pairs) {
      const { key, value } = pair;
      if (key.status === "aborted")
        return INVALID;
      if (value.status === "aborted")
        return INVALID;
      if (key.status === "dirty")
        status.dirty();
      if (value.status === "dirty")
        status.dirty();
      if (key.value !== "__proto__" && (typeof value.value !== "undefined" || pair.alwaysSet)) {
        finalObject[key.value] = value.value;
      }
    }
    return { status: status.value, value: finalObject };
  }
};
var INVALID = Object.freeze({
  status: "aborted"
});
var DIRTY = (value) => ({ status: "dirty", value });
var OK = (value) => ({ status: "valid", value });
var isAborted = (x) => x.status === "aborted";
var isDirty = (x) => x.status === "dirty";
var isValid = (x) => x.status === "valid";
var isAsync = (x) => typeof Promise !== "undefined" && x instanceof Promise;

// ../../../../opt/npm-tools/node_modules/zod/v3/helpers/errorUtil.js
var errorUtil;
(function(errorUtil2) {
  errorUtil2.errToObj = (message) => typeof message === "string" ? { message } : message || {};
  errorUtil2.toString = (message) => typeof message === "string" ? message : message?.message;
})(errorUtil || (errorUtil = {}));

// ../../../../opt/npm-tools/node_modules/zod/v3/types.js
var ParseInputLazyPath = class {
  constructor(parent, value, path4, key) {
    this._cachedPath = [];
    this.parent = parent;
    this.data = value;
    this._path = path4;
    this._key = key;
  }
  get path() {
    if (!this._cachedPath.length) {
      if (Array.isArray(this._key)) {
        this._cachedPath.push(...this._path, ...this._key);
      } else {
        this._cachedPath.push(...this._path, this._key);
      }
    }
    return this._cachedPath;
  }
};
var handleResult = (ctx, result) => {
  if (isValid(result)) {
    return { success: true, data: result.value };
  } else {
    if (!ctx.common.issues.length) {
      throw new Error("Validation failed but no issues detected.");
    }
    return {
      success: false,
      get error() {
        if (this._error)
          return this._error;
        const error = new ZodError(ctx.common.issues);
        this._error = error;
        return this._error;
      }
    };
  }
};
function processCreateParams(params) {
  if (!params)
    return {};
  const { errorMap: errorMap2, invalid_type_error, required_error, description } = params;
  if (errorMap2 && (invalid_type_error || required_error)) {
    throw new Error(`Can't use "invalid_type_error" or "required_error" in conjunction with custom error map.`);
  }
  if (errorMap2)
    return { errorMap: errorMap2, description };
  const customMap = (iss, ctx) => {
    const { message } = params;
    if (iss.code === "invalid_enum_value") {
      return { message: message ?? ctx.defaultError };
    }
    if (typeof ctx.data === "undefined") {
      return { message: message ?? required_error ?? ctx.defaultError };
    }
    if (iss.code !== "invalid_type")
      return { message: ctx.defaultError };
    return { message: message ?? invalid_type_error ?? ctx.defaultError };
  };
  return { errorMap: customMap, description };
}
var ZodType = class {
  get description() {
    return this._def.description;
  }
  _getType(input) {
    return getParsedType(input.data);
  }
  _getOrReturnCtx(input, ctx) {
    return ctx || {
      common: input.parent.common,
      data: input.data,
      parsedType: getParsedType(input.data),
      schemaErrorMap: this._def.errorMap,
      path: input.path,
      parent: input.parent
    };
  }
  _processInputParams(input) {
    return {
      status: new ParseStatus(),
      ctx: {
        common: input.parent.common,
        data: input.data,
        parsedType: getParsedType(input.data),
        schemaErrorMap: this._def.errorMap,
        path: input.path,
        parent: input.parent
      }
    };
  }
  _parseSync(input) {
    const result = this._parse(input);
    if (isAsync(result)) {
      throw new Error("Synchronous parse encountered promise.");
    }
    return result;
  }
  _parseAsync(input) {
    const result = this._parse(input);
    return Promise.resolve(result);
  }
  parse(data, params) {
    const result = this.safeParse(data, params);
    if (result.success)
      return result.data;
    throw result.error;
  }
  safeParse(data, params) {
    const ctx = {
      common: {
        issues: [],
        async: params?.async ?? false,
        contextualErrorMap: params?.errorMap
      },
      path: params?.path || [],
      schemaErrorMap: this._def.errorMap,
      parent: null,
      data,
      parsedType: getParsedType(data)
    };
    const result = this._parseSync({ data, path: ctx.path, parent: ctx });
    return handleResult(ctx, result);
  }
  "~validate"(data) {
    const ctx = {
      common: {
        issues: [],
        async: !!this["~standard"].async
      },
      path: [],
      schemaErrorMap: this._def.errorMap,
      parent: null,
      data,
      parsedType: getParsedType(data)
    };
    if (!this["~standard"].async) {
      try {
        const result = this._parseSync({ data, path: [], parent: ctx });
        return isValid(result) ? {
          value: result.value
        } : {
          issues: ctx.common.issues
        };
      } catch (err) {
        if (err?.message?.toLowerCase()?.includes("encountered")) {
          this["~standard"].async = true;
        }
        ctx.common = {
          issues: [],
          async: true
        };
      }
    }
    return this._parseAsync({ data, path: [], parent: ctx }).then((result) => isValid(result) ? {
      value: result.value
    } : {
      issues: ctx.common.issues
    });
  }
  async parseAsync(data, params) {
    const result = await this.safeParseAsync(data, params);
    if (result.success)
      return result.data;
    throw result.error;
  }
  async safeParseAsync(data, params) {
    const ctx = {
      common: {
        issues: [],
        contextualErrorMap: params?.errorMap,
        async: true
      },
      path: params?.path || [],
      schemaErrorMap: this._def.errorMap,
      parent: null,
      data,
      parsedType: getParsedType(data)
    };
    const maybeAsyncResult = this._parse({ data, path: ctx.path, parent: ctx });
    const result = await (isAsync(maybeAsyncResult) ? maybeAsyncResult : Promise.resolve(maybeAsyncResult));
    return handleResult(ctx, result);
  }
  refine(check, message) {
    const getIssueProperties = (val) => {
      if (typeof message === "string" || typeof message === "undefined") {
        return { message };
      } else if (typeof message === "function") {
        return message(val);
      } else {
        return message;
      }
    };
    return this._refinement((val, ctx) => {
      const result = check(val);
      const setError = () => ctx.addIssue({
        code: ZodIssueCode.custom,
        ...getIssueProperties(val)
      });
      if (typeof Promise !== "undefined" && result instanceof Promise) {
        return result.then((data) => {
          if (!data) {
            setError();
            return false;
          } else {
            return true;
          }
        });
      }
      if (!result) {
        setError();
        return false;
      } else {
        return true;
      }
    });
  }
  refinement(check, refinementData) {
    return this._refinement((val, ctx) => {
      if (!check(val)) {
        ctx.addIssue(typeof refinementData === "function" ? refinementData(val, ctx) : refinementData);
        return false;
      } else {
        return true;
      }
    });
  }
  _refinement(refinement) {
    return new ZodEffects({
      schema: this,
      typeName: ZodFirstPartyTypeKind.ZodEffects,
      effect: { type: "refinement", refinement }
    });
  }
  superRefine(refinement) {
    return this._refinement(refinement);
  }
  constructor(def) {
    this.spa = this.safeParseAsync;
    this._def = def;
    this.parse = this.parse.bind(this);
    this.safeParse = this.safeParse.bind(this);
    this.parseAsync = this.parseAsync.bind(this);
    this.safeParseAsync = this.safeParseAsync.bind(this);
    this.spa = this.spa.bind(this);
    this.refine = this.refine.bind(this);
    this.refinement = this.refinement.bind(this);
    this.superRefine = this.superRefine.bind(this);
    this.optional = this.optional.bind(this);
    this.nullable = this.nullable.bind(this);
    this.nullish = this.nullish.bind(this);
    this.array = this.array.bind(this);
    this.promise = this.promise.bind(this);
    this.or = this.or.bind(this);
    this.and = this.and.bind(this);
    this.transform = this.transform.bind(this);
    this.brand = this.brand.bind(this);
    this.default = this.default.bind(this);
    this.catch = this.catch.bind(this);
    this.describe = this.describe.bind(this);
    this.pipe = this.pipe.bind(this);
    this.readonly = this.readonly.bind(this);
    this.isNullable = this.isNullable.bind(this);
    this.isOptional = this.isOptional.bind(this);
    this["~standard"] = {
      version: 1,
      vendor: "zod",
      validate: (data) => this["~validate"](data)
    };
  }
  optional() {
    return ZodOptional.create(this, this._def);
  }
  nullable() {
    return ZodNullable.create(this, this._def);
  }
  nullish() {
    return this.nullable().optional();
  }
  array() {
    return ZodArray.create(this);
  }
  promise() {
    return ZodPromise.create(this, this._def);
  }
  or(option) {
    return ZodUnion.create([this, option], this._def);
  }
  and(incoming) {
    return ZodIntersection.create(this, incoming, this._def);
  }
  transform(transform) {
    return new ZodEffects({
      ...processCreateParams(this._def),
      schema: this,
      typeName: ZodFirstPartyTypeKind.ZodEffects,
      effect: { type: "transform", transform }
    });
  }
  default(def) {
    const defaultValueFunc = typeof def === "function" ? def : () => def;
    return new ZodDefault({
      ...processCreateParams(this._def),
      innerType: this,
      defaultValue: defaultValueFunc,
      typeName: ZodFirstPartyTypeKind.ZodDefault
    });
  }
  brand() {
    return new ZodBranded({
      typeName: ZodFirstPartyTypeKind.ZodBranded,
      type: this,
      ...processCreateParams(this._def)
    });
  }
  catch(def) {
    const catchValueFunc = typeof def === "function" ? def : () => def;
    return new ZodCatch({
      ...processCreateParams(this._def),
      innerType: this,
      catchValue: catchValueFunc,
      typeName: ZodFirstPartyTypeKind.ZodCatch
    });
  }
  describe(description) {
    const This = this.constructor;
    return new This({
      ...this._def,
      description
    });
  }
  pipe(target) {
    return ZodPipeline.create(this, target);
  }
  readonly() {
    return ZodReadonly.create(this);
  }
  isOptional() {
    return this.safeParse(void 0).success;
  }
  isNullable() {
    return this.safeParse(null).success;
  }
};
var cuidRegex = /^c[^\s-]{8,}$/i;
var cuid2Regex = /^[0-9a-z]+$/;
var ulidRegex = /^[0-9A-HJKMNP-TV-Z]{26}$/i;
var uuidRegex = /^[0-9a-fA-F]{8}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{12}$/i;
var nanoidRegex = /^[a-z0-9_-]{21}$/i;
var jwtRegex = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/;
var durationRegex = /^[-+]?P(?!$)(?:(?:[-+]?\d+Y)|(?:[-+]?\d+[.,]\d+Y$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:(?:[-+]?\d+W)|(?:[-+]?\d+[.,]\d+W$))?(?:(?:[-+]?\d+D)|(?:[-+]?\d+[.,]\d+D$))?(?:T(?=[\d+-])(?:(?:[-+]?\d+H)|(?:[-+]?\d+[.,]\d+H$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:[-+]?\d+(?:[.,]\d+)?S)?)??$/;
var emailRegex = /^(?!\.)(?!.*\.\.)([A-Z0-9_'+\-\.]*)[A-Z0-9_+-]@([A-Z0-9][A-Z0-9\-]*\.)+[A-Z]{2,}$/i;
var _emojiRegex = `^(\\p{Extended_Pictographic}|\\p{Emoji_Component})+$`;
var emojiRegex;
var ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
var ipv4CidrRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/(3[0-2]|[12]?[0-9])$/;
var ipv6Regex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))$/;
var ipv6CidrRegex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
var base64Regex = /^([0-9a-zA-Z+/]{4})*(([0-9a-zA-Z+/]{2}==)|([0-9a-zA-Z+/]{3}=))?$/;
var base64urlRegex = /^([0-9a-zA-Z-_]{4})*(([0-9a-zA-Z-_]{2}(==)?)|([0-9a-zA-Z-_]{3}(=)?))?$/;
var dateRegexSource = `((\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-((0[13578]|1[02])-(0[1-9]|[12]\\d|3[01])|(0[469]|11)-(0[1-9]|[12]\\d|30)|(02)-(0[1-9]|1\\d|2[0-8])))`;
var dateRegex = new RegExp(`^${dateRegexSource}$`);
function timeRegexSource(args) {
  let secondsRegexSource = `[0-5]\\d`;
  if (args.precision) {
    secondsRegexSource = `${secondsRegexSource}\\.\\d{${args.precision}}`;
  } else if (args.precision == null) {
    secondsRegexSource = `${secondsRegexSource}(\\.\\d+)?`;
  }
  const secondsQuantifier = args.precision ? "+" : "?";
  return `([01]\\d|2[0-3]):[0-5]\\d(:${secondsRegexSource})${secondsQuantifier}`;
}
function timeRegex(args) {
  return new RegExp(`^${timeRegexSource(args)}$`);
}
function datetimeRegex(args) {
  let regex = `${dateRegexSource}T${timeRegexSource(args)}`;
  const opts = [];
  opts.push(args.local ? `Z?` : `Z`);
  if (args.offset)
    opts.push(`([+-]\\d{2}:?\\d{2})`);
  regex = `${regex}(${opts.join("|")})`;
  return new RegExp(`^${regex}$`);
}
function isValidIP(ip, version2) {
  if ((version2 === "v4" || !version2) && ipv4Regex.test(ip)) {
    return true;
  }
  if ((version2 === "v6" || !version2) && ipv6Regex.test(ip)) {
    return true;
  }
  return false;
}
function isValidJWT(jwt, alg) {
  if (!jwtRegex.test(jwt))
    return false;
  try {
    const [header] = jwt.split(".");
    if (!header)
      return false;
    const base64 = header.replace(/-/g, "+").replace(/_/g, "/").padEnd(header.length + (4 - header.length % 4) % 4, "=");
    const decoded = JSON.parse(atob(base64));
    if (typeof decoded !== "object" || decoded === null)
      return false;
    if ("typ" in decoded && decoded?.typ !== "JWT")
      return false;
    if (!decoded.alg)
      return false;
    if (alg && decoded.alg !== alg)
      return false;
    return true;
  } catch {
    return false;
  }
}
function isValidCidr(ip, version2) {
  if ((version2 === "v4" || !version2) && ipv4CidrRegex.test(ip)) {
    return true;
  }
  if ((version2 === "v6" || !version2) && ipv6CidrRegex.test(ip)) {
    return true;
  }
  return false;
}
var ZodString = class _ZodString extends ZodType {
  _parse(input) {
    if (this._def.coerce) {
      input.data = String(input.data);
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.string) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.string,
        received: ctx2.parsedType
      });
      return INVALID;
    }
    const status = new ParseStatus();
    let ctx = void 0;
    for (const check of this._def.checks) {
      if (check.kind === "min") {
        if (input.data.length < check.value) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            minimum: check.value,
            type: "string",
            inclusive: true,
            exact: false,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "max") {
        if (input.data.length > check.value) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            maximum: check.value,
            type: "string",
            inclusive: true,
            exact: false,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "length") {
        const tooBig = input.data.length > check.value;
        const tooSmall = input.data.length < check.value;
        if (tooBig || tooSmall) {
          ctx = this._getOrReturnCtx(input, ctx);
          if (tooBig) {
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_big,
              maximum: check.value,
              type: "string",
              inclusive: true,
              exact: true,
              message: check.message
            });
          } else if (tooSmall) {
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_small,
              minimum: check.value,
              type: "string",
              inclusive: true,
              exact: true,
              message: check.message
            });
          }
          status.dirty();
        }
      } else if (check.kind === "email") {
        if (!emailRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "email",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "emoji") {
        if (!emojiRegex) {
          emojiRegex = new RegExp(_emojiRegex, "u");
        }
        if (!emojiRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "emoji",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "uuid") {
        if (!uuidRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "uuid",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "nanoid") {
        if (!nanoidRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "nanoid",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "cuid") {
        if (!cuidRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "cuid",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "cuid2") {
        if (!cuid2Regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "cuid2",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "ulid") {
        if (!ulidRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "ulid",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "url") {
        try {
          new URL(input.data);
        } catch {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "url",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "regex") {
        check.regex.lastIndex = 0;
        const testResult = check.regex.test(input.data);
        if (!testResult) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "regex",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "trim") {
        input.data = input.data.trim();
      } else if (check.kind === "includes") {
        if (!input.data.includes(check.value, check.position)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: { includes: check.value, position: check.position },
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "toLowerCase") {
        input.data = input.data.toLowerCase();
      } else if (check.kind === "toUpperCase") {
        input.data = input.data.toUpperCase();
      } else if (check.kind === "startsWith") {
        if (!input.data.startsWith(check.value)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: { startsWith: check.value },
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "endsWith") {
        if (!input.data.endsWith(check.value)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: { endsWith: check.value },
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "datetime") {
        const regex = datetimeRegex(check);
        if (!regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: "datetime",
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "date") {
        const regex = dateRegex;
        if (!regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: "date",
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "time") {
        const regex = timeRegex(check);
        if (!regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: "time",
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "duration") {
        if (!durationRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "duration",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "ip") {
        if (!isValidIP(input.data, check.version)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "ip",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "jwt") {
        if (!isValidJWT(input.data, check.alg)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "jwt",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "cidr") {
        if (!isValidCidr(input.data, check.version)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "cidr",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "base64") {
        if (!base64Regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "base64",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "base64url") {
        if (!base64urlRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "base64url",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else {
        util.assertNever(check);
      }
    }
    return { status: status.value, value: input.data };
  }
  _regex(regex, validation, message) {
    return this.refinement((data) => regex.test(data), {
      validation,
      code: ZodIssueCode.invalid_string,
      ...errorUtil.errToObj(message)
    });
  }
  _addCheck(check) {
    return new _ZodString({
      ...this._def,
      checks: [...this._def.checks, check]
    });
  }
  email(message) {
    return this._addCheck({ kind: "email", ...errorUtil.errToObj(message) });
  }
  url(message) {
    return this._addCheck({ kind: "url", ...errorUtil.errToObj(message) });
  }
  emoji(message) {
    return this._addCheck({ kind: "emoji", ...errorUtil.errToObj(message) });
  }
  uuid(message) {
    return this._addCheck({ kind: "uuid", ...errorUtil.errToObj(message) });
  }
  nanoid(message) {
    return this._addCheck({ kind: "nanoid", ...errorUtil.errToObj(message) });
  }
  cuid(message) {
    return this._addCheck({ kind: "cuid", ...errorUtil.errToObj(message) });
  }
  cuid2(message) {
    return this._addCheck({ kind: "cuid2", ...errorUtil.errToObj(message) });
  }
  ulid(message) {
    return this._addCheck({ kind: "ulid", ...errorUtil.errToObj(message) });
  }
  base64(message) {
    return this._addCheck({ kind: "base64", ...errorUtil.errToObj(message) });
  }
  base64url(message) {
    return this._addCheck({
      kind: "base64url",
      ...errorUtil.errToObj(message)
    });
  }
  jwt(options) {
    return this._addCheck({ kind: "jwt", ...errorUtil.errToObj(options) });
  }
  ip(options) {
    return this._addCheck({ kind: "ip", ...errorUtil.errToObj(options) });
  }
  cidr(options) {
    return this._addCheck({ kind: "cidr", ...errorUtil.errToObj(options) });
  }
  datetime(options) {
    if (typeof options === "string") {
      return this._addCheck({
        kind: "datetime",
        precision: null,
        offset: false,
        local: false,
        message: options
      });
    }
    return this._addCheck({
      kind: "datetime",
      precision: typeof options?.precision === "undefined" ? null : options?.precision,
      offset: options?.offset ?? false,
      local: options?.local ?? false,
      ...errorUtil.errToObj(options?.message)
    });
  }
  date(message) {
    return this._addCheck({ kind: "date", message });
  }
  time(options) {
    if (typeof options === "string") {
      return this._addCheck({
        kind: "time",
        precision: null,
        message: options
      });
    }
    return this._addCheck({
      kind: "time",
      precision: typeof options?.precision === "undefined" ? null : options?.precision,
      ...errorUtil.errToObj(options?.message)
    });
  }
  duration(message) {
    return this._addCheck({ kind: "duration", ...errorUtil.errToObj(message) });
  }
  regex(regex, message) {
    return this._addCheck({
      kind: "regex",
      regex,
      ...errorUtil.errToObj(message)
    });
  }
  includes(value, options) {
    return this._addCheck({
      kind: "includes",
      value,
      position: options?.position,
      ...errorUtil.errToObj(options?.message)
    });
  }
  startsWith(value, message) {
    return this._addCheck({
      kind: "startsWith",
      value,
      ...errorUtil.errToObj(message)
    });
  }
  endsWith(value, message) {
    return this._addCheck({
      kind: "endsWith",
      value,
      ...errorUtil.errToObj(message)
    });
  }
  min(minLength, message) {
    return this._addCheck({
      kind: "min",
      value: minLength,
      ...errorUtil.errToObj(message)
    });
  }
  max(maxLength, message) {
    return this._addCheck({
      kind: "max",
      value: maxLength,
      ...errorUtil.errToObj(message)
    });
  }
  length(len, message) {
    return this._addCheck({
      kind: "length",
      value: len,
      ...errorUtil.errToObj(message)
    });
  }
  /**
   * Equivalent to `.min(1)`
   */
  nonempty(message) {
    return this.min(1, errorUtil.errToObj(message));
  }
  trim() {
    return new _ZodString({
      ...this._def,
      checks: [...this._def.checks, { kind: "trim" }]
    });
  }
  toLowerCase() {
    return new _ZodString({
      ...this._def,
      checks: [...this._def.checks, { kind: "toLowerCase" }]
    });
  }
  toUpperCase() {
    return new _ZodString({
      ...this._def,
      checks: [...this._def.checks, { kind: "toUpperCase" }]
    });
  }
  get isDatetime() {
    return !!this._def.checks.find((ch) => ch.kind === "datetime");
  }
  get isDate() {
    return !!this._def.checks.find((ch) => ch.kind === "date");
  }
  get isTime() {
    return !!this._def.checks.find((ch) => ch.kind === "time");
  }
  get isDuration() {
    return !!this._def.checks.find((ch) => ch.kind === "duration");
  }
  get isEmail() {
    return !!this._def.checks.find((ch) => ch.kind === "email");
  }
  get isURL() {
    return !!this._def.checks.find((ch) => ch.kind === "url");
  }
  get isEmoji() {
    return !!this._def.checks.find((ch) => ch.kind === "emoji");
  }
  get isUUID() {
    return !!this._def.checks.find((ch) => ch.kind === "uuid");
  }
  get isNANOID() {
    return !!this._def.checks.find((ch) => ch.kind === "nanoid");
  }
  get isCUID() {
    return !!this._def.checks.find((ch) => ch.kind === "cuid");
  }
  get isCUID2() {
    return !!this._def.checks.find((ch) => ch.kind === "cuid2");
  }
  get isULID() {
    return !!this._def.checks.find((ch) => ch.kind === "ulid");
  }
  get isIP() {
    return !!this._def.checks.find((ch) => ch.kind === "ip");
  }
  get isCIDR() {
    return !!this._def.checks.find((ch) => ch.kind === "cidr");
  }
  get isBase64() {
    return !!this._def.checks.find((ch) => ch.kind === "base64");
  }
  get isBase64url() {
    return !!this._def.checks.find((ch) => ch.kind === "base64url");
  }
  get minLength() {
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      }
    }
    return min;
  }
  get maxLength() {
    let max = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return max;
  }
};
ZodString.create = (params) => {
  return new ZodString({
    checks: [],
    typeName: ZodFirstPartyTypeKind.ZodString,
    coerce: params?.coerce ?? false,
    ...processCreateParams(params)
  });
};
function floatSafeRemainder(val, step) {
  const valDecCount = (val.toString().split(".")[1] || "").length;
  const stepDecCount = (step.toString().split(".")[1] || "").length;
  const decCount = valDecCount > stepDecCount ? valDecCount : stepDecCount;
  const valInt = Number.parseInt(val.toFixed(decCount).replace(".", ""));
  const stepInt = Number.parseInt(step.toFixed(decCount).replace(".", ""));
  return valInt % stepInt / 10 ** decCount;
}
var ZodNumber = class _ZodNumber extends ZodType {
  constructor() {
    super(...arguments);
    this.min = this.gte;
    this.max = this.lte;
    this.step = this.multipleOf;
  }
  _parse(input) {
    if (this._def.coerce) {
      input.data = Number(input.data);
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.number) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.number,
        received: ctx2.parsedType
      });
      return INVALID;
    }
    let ctx = void 0;
    const status = new ParseStatus();
    for (const check of this._def.checks) {
      if (check.kind === "int") {
        if (!util.isInteger(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_type,
            expected: "integer",
            received: "float",
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "min") {
        const tooSmall = check.inclusive ? input.data < check.value : input.data <= check.value;
        if (tooSmall) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            minimum: check.value,
            type: "number",
            inclusive: check.inclusive,
            exact: false,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "max") {
        const tooBig = check.inclusive ? input.data > check.value : input.data >= check.value;
        if (tooBig) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            maximum: check.value,
            type: "number",
            inclusive: check.inclusive,
            exact: false,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "multipleOf") {
        if (floatSafeRemainder(input.data, check.value) !== 0) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.not_multiple_of,
            multipleOf: check.value,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "finite") {
        if (!Number.isFinite(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.not_finite,
            message: check.message
          });
          status.dirty();
        }
      } else {
        util.assertNever(check);
      }
    }
    return { status: status.value, value: input.data };
  }
  gte(value, message) {
    return this.setLimit("min", value, true, errorUtil.toString(message));
  }
  gt(value, message) {
    return this.setLimit("min", value, false, errorUtil.toString(message));
  }
  lte(value, message) {
    return this.setLimit("max", value, true, errorUtil.toString(message));
  }
  lt(value, message) {
    return this.setLimit("max", value, false, errorUtil.toString(message));
  }
  setLimit(kind, value, inclusive, message) {
    return new _ZodNumber({
      ...this._def,
      checks: [
        ...this._def.checks,
        {
          kind,
          value,
          inclusive,
          message: errorUtil.toString(message)
        }
      ]
    });
  }
  _addCheck(check) {
    return new _ZodNumber({
      ...this._def,
      checks: [...this._def.checks, check]
    });
  }
  int(message) {
    return this._addCheck({
      kind: "int",
      message: errorUtil.toString(message)
    });
  }
  positive(message) {
    return this._addCheck({
      kind: "min",
      value: 0,
      inclusive: false,
      message: errorUtil.toString(message)
    });
  }
  negative(message) {
    return this._addCheck({
      kind: "max",
      value: 0,
      inclusive: false,
      message: errorUtil.toString(message)
    });
  }
  nonpositive(message) {
    return this._addCheck({
      kind: "max",
      value: 0,
      inclusive: true,
      message: errorUtil.toString(message)
    });
  }
  nonnegative(message) {
    return this._addCheck({
      kind: "min",
      value: 0,
      inclusive: true,
      message: errorUtil.toString(message)
    });
  }
  multipleOf(value, message) {
    return this._addCheck({
      kind: "multipleOf",
      value,
      message: errorUtil.toString(message)
    });
  }
  finite(message) {
    return this._addCheck({
      kind: "finite",
      message: errorUtil.toString(message)
    });
  }
  safe(message) {
    return this._addCheck({
      kind: "min",
      inclusive: true,
      value: Number.MIN_SAFE_INTEGER,
      message: errorUtil.toString(message)
    })._addCheck({
      kind: "max",
      inclusive: true,
      value: Number.MAX_SAFE_INTEGER,
      message: errorUtil.toString(message)
    });
  }
  get minValue() {
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      }
    }
    return min;
  }
  get maxValue() {
    let max = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return max;
  }
  get isInt() {
    return !!this._def.checks.find((ch) => ch.kind === "int" || ch.kind === "multipleOf" && util.isInteger(ch.value));
  }
  get isFinite() {
    let max = null;
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "finite" || ch.kind === "int" || ch.kind === "multipleOf") {
        return true;
      } else if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      } else if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return Number.isFinite(min) && Number.isFinite(max);
  }
};
ZodNumber.create = (params) => {
  return new ZodNumber({
    checks: [],
    typeName: ZodFirstPartyTypeKind.ZodNumber,
    coerce: params?.coerce || false,
    ...processCreateParams(params)
  });
};
var ZodBigInt = class _ZodBigInt extends ZodType {
  constructor() {
    super(...arguments);
    this.min = this.gte;
    this.max = this.lte;
  }
  _parse(input) {
    if (this._def.coerce) {
      try {
        input.data = BigInt(input.data);
      } catch {
        return this._getInvalidInput(input);
      }
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.bigint) {
      return this._getInvalidInput(input);
    }
    let ctx = void 0;
    const status = new ParseStatus();
    for (const check of this._def.checks) {
      if (check.kind === "min") {
        const tooSmall = check.inclusive ? input.data < check.value : input.data <= check.value;
        if (tooSmall) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            type: "bigint",
            minimum: check.value,
            inclusive: check.inclusive,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "max") {
        const tooBig = check.inclusive ? input.data > check.value : input.data >= check.value;
        if (tooBig) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            type: "bigint",
            maximum: check.value,
            inclusive: check.inclusive,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "multipleOf") {
        if (input.data % check.value !== BigInt(0)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.not_multiple_of,
            multipleOf: check.value,
            message: check.message
          });
          status.dirty();
        }
      } else {
        util.assertNever(check);
      }
    }
    return { status: status.value, value: input.data };
  }
  _getInvalidInput(input) {
    const ctx = this._getOrReturnCtx(input);
    addIssueToContext(ctx, {
      code: ZodIssueCode.invalid_type,
      expected: ZodParsedType.bigint,
      received: ctx.parsedType
    });
    return INVALID;
  }
  gte(value, message) {
    return this.setLimit("min", value, true, errorUtil.toString(message));
  }
  gt(value, message) {
    return this.setLimit("min", value, false, errorUtil.toString(message));
  }
  lte(value, message) {
    return this.setLimit("max", value, true, errorUtil.toString(message));
  }
  lt(value, message) {
    return this.setLimit("max", value, false, errorUtil.toString(message));
  }
  setLimit(kind, value, inclusive, message) {
    return new _ZodBigInt({
      ...this._def,
      checks: [
        ...this._def.checks,
        {
          kind,
          value,
          inclusive,
          message: errorUtil.toString(message)
        }
      ]
    });
  }
  _addCheck(check) {
    return new _ZodBigInt({
      ...this._def,
      checks: [...this._def.checks, check]
    });
  }
  positive(message) {
    return this._addCheck({
      kind: "min",
      value: BigInt(0),
      inclusive: false,
      message: errorUtil.toString(message)
    });
  }
  negative(message) {
    return this._addCheck({
      kind: "max",
      value: BigInt(0),
      inclusive: false,
      message: errorUtil.toString(message)
    });
  }
  nonpositive(message) {
    return this._addCheck({
      kind: "max",
      value: BigInt(0),
      inclusive: true,
      message: errorUtil.toString(message)
    });
  }
  nonnegative(message) {
    return this._addCheck({
      kind: "min",
      value: BigInt(0),
      inclusive: true,
      message: errorUtil.toString(message)
    });
  }
  multipleOf(value, message) {
    return this._addCheck({
      kind: "multipleOf",
      value,
      message: errorUtil.toString(message)
    });
  }
  get minValue() {
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      }
    }
    return min;
  }
  get maxValue() {
    let max = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return max;
  }
};
ZodBigInt.create = (params) => {
  return new ZodBigInt({
    checks: [],
    typeName: ZodFirstPartyTypeKind.ZodBigInt,
    coerce: params?.coerce ?? false,
    ...processCreateParams(params)
  });
};
var ZodBoolean = class extends ZodType {
  _parse(input) {
    if (this._def.coerce) {
      input.data = Boolean(input.data);
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.boolean) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.boolean,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodBoolean.create = (params) => {
  return new ZodBoolean({
    typeName: ZodFirstPartyTypeKind.ZodBoolean,
    coerce: params?.coerce || false,
    ...processCreateParams(params)
  });
};
var ZodDate = class _ZodDate extends ZodType {
  _parse(input) {
    if (this._def.coerce) {
      input.data = new Date(input.data);
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.date) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.date,
        received: ctx2.parsedType
      });
      return INVALID;
    }
    if (Number.isNaN(input.data.getTime())) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_date
      });
      return INVALID;
    }
    const status = new ParseStatus();
    let ctx = void 0;
    for (const check of this._def.checks) {
      if (check.kind === "min") {
        if (input.data.getTime() < check.value) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            message: check.message,
            inclusive: true,
            exact: false,
            minimum: check.value,
            type: "date"
          });
          status.dirty();
        }
      } else if (check.kind === "max") {
        if (input.data.getTime() > check.value) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            message: check.message,
            inclusive: true,
            exact: false,
            maximum: check.value,
            type: "date"
          });
          status.dirty();
        }
      } else {
        util.assertNever(check);
      }
    }
    return {
      status: status.value,
      value: new Date(input.data.getTime())
    };
  }
  _addCheck(check) {
    return new _ZodDate({
      ...this._def,
      checks: [...this._def.checks, check]
    });
  }
  min(minDate, message) {
    return this._addCheck({
      kind: "min",
      value: minDate.getTime(),
      message: errorUtil.toString(message)
    });
  }
  max(maxDate, message) {
    return this._addCheck({
      kind: "max",
      value: maxDate.getTime(),
      message: errorUtil.toString(message)
    });
  }
  get minDate() {
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      }
    }
    return min != null ? new Date(min) : null;
  }
  get maxDate() {
    let max = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return max != null ? new Date(max) : null;
  }
};
ZodDate.create = (params) => {
  return new ZodDate({
    checks: [],
    coerce: params?.coerce || false,
    typeName: ZodFirstPartyTypeKind.ZodDate,
    ...processCreateParams(params)
  });
};
var ZodSymbol = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.symbol) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.symbol,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodSymbol.create = (params) => {
  return new ZodSymbol({
    typeName: ZodFirstPartyTypeKind.ZodSymbol,
    ...processCreateParams(params)
  });
};
var ZodUndefined = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.undefined) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.undefined,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodUndefined.create = (params) => {
  return new ZodUndefined({
    typeName: ZodFirstPartyTypeKind.ZodUndefined,
    ...processCreateParams(params)
  });
};
var ZodNull = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.null) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.null,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodNull.create = (params) => {
  return new ZodNull({
    typeName: ZodFirstPartyTypeKind.ZodNull,
    ...processCreateParams(params)
  });
};
var ZodAny = class extends ZodType {
  constructor() {
    super(...arguments);
    this._any = true;
  }
  _parse(input) {
    return OK(input.data);
  }
};
ZodAny.create = (params) => {
  return new ZodAny({
    typeName: ZodFirstPartyTypeKind.ZodAny,
    ...processCreateParams(params)
  });
};
var ZodUnknown = class extends ZodType {
  constructor() {
    super(...arguments);
    this._unknown = true;
  }
  _parse(input) {
    return OK(input.data);
  }
};
ZodUnknown.create = (params) => {
  return new ZodUnknown({
    typeName: ZodFirstPartyTypeKind.ZodUnknown,
    ...processCreateParams(params)
  });
};
var ZodNever = class extends ZodType {
  _parse(input) {
    const ctx = this._getOrReturnCtx(input);
    addIssueToContext(ctx, {
      code: ZodIssueCode.invalid_type,
      expected: ZodParsedType.never,
      received: ctx.parsedType
    });
    return INVALID;
  }
};
ZodNever.create = (params) => {
  return new ZodNever({
    typeName: ZodFirstPartyTypeKind.ZodNever,
    ...processCreateParams(params)
  });
};
var ZodVoid = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.undefined) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.void,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodVoid.create = (params) => {
  return new ZodVoid({
    typeName: ZodFirstPartyTypeKind.ZodVoid,
    ...processCreateParams(params)
  });
};
var ZodArray = class _ZodArray extends ZodType {
  _parse(input) {
    const { ctx, status } = this._processInputParams(input);
    const def = this._def;
    if (ctx.parsedType !== ZodParsedType.array) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.array,
        received: ctx.parsedType
      });
      return INVALID;
    }
    if (def.exactLength !== null) {
      const tooBig = ctx.data.length > def.exactLength.value;
      const tooSmall = ctx.data.length < def.exactLength.value;
      if (tooBig || tooSmall) {
        addIssueToContext(ctx, {
          code: tooBig ? ZodIssueCode.too_big : ZodIssueCode.too_small,
          minimum: tooSmall ? def.exactLength.value : void 0,
          maximum: tooBig ? def.exactLength.value : void 0,
          type: "array",
          inclusive: true,
          exact: true,
          message: def.exactLength.message
        });
        status.dirty();
      }
    }
    if (def.minLength !== null) {
      if (ctx.data.length < def.minLength.value) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_small,
          minimum: def.minLength.value,
          type: "array",
          inclusive: true,
          exact: false,
          message: def.minLength.message
        });
        status.dirty();
      }
    }
    if (def.maxLength !== null) {
      if (ctx.data.length > def.maxLength.value) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_big,
          maximum: def.maxLength.value,
          type: "array",
          inclusive: true,
          exact: false,
          message: def.maxLength.message
        });
        status.dirty();
      }
    }
    if (ctx.common.async) {
      return Promise.all([...ctx.data].map((item, i) => {
        return def.type._parseAsync(new ParseInputLazyPath(ctx, item, ctx.path, i));
      })).then((result2) => {
        return ParseStatus.mergeArray(status, result2);
      });
    }
    const result = [...ctx.data].map((item, i) => {
      return def.type._parseSync(new ParseInputLazyPath(ctx, item, ctx.path, i));
    });
    return ParseStatus.mergeArray(status, result);
  }
  get element() {
    return this._def.type;
  }
  min(minLength, message) {
    return new _ZodArray({
      ...this._def,
      minLength: { value: minLength, message: errorUtil.toString(message) }
    });
  }
  max(maxLength, message) {
    return new _ZodArray({
      ...this._def,
      maxLength: { value: maxLength, message: errorUtil.toString(message) }
    });
  }
  length(len, message) {
    return new _ZodArray({
      ...this._def,
      exactLength: { value: len, message: errorUtil.toString(message) }
    });
  }
  nonempty(message) {
    return this.min(1, message);
  }
};
ZodArray.create = (schema, params) => {
  return new ZodArray({
    type: schema,
    minLength: null,
    maxLength: null,
    exactLength: null,
    typeName: ZodFirstPartyTypeKind.ZodArray,
    ...processCreateParams(params)
  });
};
function deepPartialify(schema) {
  if (schema instanceof ZodObject) {
    const newShape = {};
    for (const key in schema.shape) {
      const fieldSchema = schema.shape[key];
      newShape[key] = ZodOptional.create(deepPartialify(fieldSchema));
    }
    return new ZodObject({
      ...schema._def,
      shape: () => newShape
    });
  } else if (schema instanceof ZodArray) {
    return new ZodArray({
      ...schema._def,
      type: deepPartialify(schema.element)
    });
  } else if (schema instanceof ZodOptional) {
    return ZodOptional.create(deepPartialify(schema.unwrap()));
  } else if (schema instanceof ZodNullable) {
    return ZodNullable.create(deepPartialify(schema.unwrap()));
  } else if (schema instanceof ZodTuple) {
    return ZodTuple.create(schema.items.map((item) => deepPartialify(item)));
  } else {
    return schema;
  }
}
var ZodObject = class _ZodObject extends ZodType {
  constructor() {
    super(...arguments);
    this._cached = null;
    this.nonstrict = this.passthrough;
    this.augment = this.extend;
  }
  _getCached() {
    if (this._cached !== null)
      return this._cached;
    const shape = this._def.shape();
    const keys = util.objectKeys(shape);
    this._cached = { shape, keys };
    return this._cached;
  }
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.object) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.object,
        received: ctx2.parsedType
      });
      return INVALID;
    }
    const { status, ctx } = this._processInputParams(input);
    const { shape, keys: shapeKeys } = this._getCached();
    const extraKeys = [];
    if (!(this._def.catchall instanceof ZodNever && this._def.unknownKeys === "strip")) {
      for (const key in ctx.data) {
        if (!shapeKeys.includes(key)) {
          extraKeys.push(key);
        }
      }
    }
    const pairs = [];
    for (const key of shapeKeys) {
      const keyValidator = shape[key];
      const value = ctx.data[key];
      pairs.push({
        key: { status: "valid", value: key },
        value: keyValidator._parse(new ParseInputLazyPath(ctx, value, ctx.path, key)),
        alwaysSet: key in ctx.data
      });
    }
    if (this._def.catchall instanceof ZodNever) {
      const unknownKeys = this._def.unknownKeys;
      if (unknownKeys === "passthrough") {
        for (const key of extraKeys) {
          pairs.push({
            key: { status: "valid", value: key },
            value: { status: "valid", value: ctx.data[key] }
          });
        }
      } else if (unknownKeys === "strict") {
        if (extraKeys.length > 0) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.unrecognized_keys,
            keys: extraKeys
          });
          status.dirty();
        }
      } else if (unknownKeys === "strip") {
      } else {
        throw new Error(`Internal ZodObject error: invalid unknownKeys value.`);
      }
    } else {
      const catchall = this._def.catchall;
      for (const key of extraKeys) {
        const value = ctx.data[key];
        pairs.push({
          key: { status: "valid", value: key },
          value: catchall._parse(
            new ParseInputLazyPath(ctx, value, ctx.path, key)
            //, ctx.child(key), value, getParsedType(value)
          ),
          alwaysSet: key in ctx.data
        });
      }
    }
    if (ctx.common.async) {
      return Promise.resolve().then(async () => {
        const syncPairs = [];
        for (const pair of pairs) {
          const key = await pair.key;
          const value = await pair.value;
          syncPairs.push({
            key,
            value,
            alwaysSet: pair.alwaysSet
          });
        }
        return syncPairs;
      }).then((syncPairs) => {
        return ParseStatus.mergeObjectSync(status, syncPairs);
      });
    } else {
      return ParseStatus.mergeObjectSync(status, pairs);
    }
  }
  get shape() {
    return this._def.shape();
  }
  strict(message) {
    errorUtil.errToObj;
    return new _ZodObject({
      ...this._def,
      unknownKeys: "strict",
      ...message !== void 0 ? {
        errorMap: (issue, ctx) => {
          const defaultError = this._def.errorMap?.(issue, ctx).message ?? ctx.defaultError;
          if (issue.code === "unrecognized_keys")
            return {
              message: errorUtil.errToObj(message).message ?? defaultError
            };
          return {
            message: defaultError
          };
        }
      } : {}
    });
  }
  strip() {
    return new _ZodObject({
      ...this._def,
      unknownKeys: "strip"
    });
  }
  passthrough() {
    return new _ZodObject({
      ...this._def,
      unknownKeys: "passthrough"
    });
  }
  // const AugmentFactory =
  //   <Def extends ZodObjectDef>(def: Def) =>
  //   <Augmentation extends ZodRawShape>(
  //     augmentation: Augmentation
  //   ): ZodObject<
  //     extendShape<ReturnType<Def["shape"]>, Augmentation>,
  //     Def["unknownKeys"],
  //     Def["catchall"]
  //   > => {
  //     return new ZodObject({
  //       ...def,
  //       shape: () => ({
  //         ...def.shape(),
  //         ...augmentation,
  //       }),
  //     }) as any;
  //   };
  extend(augmentation) {
    return new _ZodObject({
      ...this._def,
      shape: () => ({
        ...this._def.shape(),
        ...augmentation
      })
    });
  }
  /**
   * Prior to zod@1.0.12 there was a bug in the
   * inferred type of merged objects. Please
   * upgrade if you are experiencing issues.
   */
  merge(merging) {
    const merged = new _ZodObject({
      unknownKeys: merging._def.unknownKeys,
      catchall: merging._def.catchall,
      shape: () => ({
        ...this._def.shape(),
        ...merging._def.shape()
      }),
      typeName: ZodFirstPartyTypeKind.ZodObject
    });
    return merged;
  }
  // merge<
  //   Incoming extends AnyZodObject,
  //   Augmentation extends Incoming["shape"],
  //   NewOutput extends {
  //     [k in keyof Augmentation | keyof Output]: k extends keyof Augmentation
  //       ? Augmentation[k]["_output"]
  //       : k extends keyof Output
  //       ? Output[k]
  //       : never;
  //   },
  //   NewInput extends {
  //     [k in keyof Augmentation | keyof Input]: k extends keyof Augmentation
  //       ? Augmentation[k]["_input"]
  //       : k extends keyof Input
  //       ? Input[k]
  //       : never;
  //   }
  // >(
  //   merging: Incoming
  // ): ZodObject<
  //   extendShape<T, ReturnType<Incoming["_def"]["shape"]>>,
  //   Incoming["_def"]["unknownKeys"],
  //   Incoming["_def"]["catchall"],
  //   NewOutput,
  //   NewInput
  // > {
  //   const merged: any = new ZodObject({
  //     unknownKeys: merging._def.unknownKeys,
  //     catchall: merging._def.catchall,
  //     shape: () =>
  //       objectUtil.mergeShapes(this._def.shape(), merging._def.shape()),
  //     typeName: ZodFirstPartyTypeKind.ZodObject,
  //   }) as any;
  //   return merged;
  // }
  setKey(key, schema) {
    return this.augment({ [key]: schema });
  }
  // merge<Incoming extends AnyZodObject>(
  //   merging: Incoming
  // ): //ZodObject<T & Incoming["_shape"], UnknownKeys, Catchall> = (merging) => {
  // ZodObject<
  //   extendShape<T, ReturnType<Incoming["_def"]["shape"]>>,
  //   Incoming["_def"]["unknownKeys"],
  //   Incoming["_def"]["catchall"]
  // > {
  //   // const mergedShape = objectUtil.mergeShapes(
  //   //   this._def.shape(),
  //   //   merging._def.shape()
  //   // );
  //   const merged: any = new ZodObject({
  //     unknownKeys: merging._def.unknownKeys,
  //     catchall: merging._def.catchall,
  //     shape: () =>
  //       objectUtil.mergeShapes(this._def.shape(), merging._def.shape()),
  //     typeName: ZodFirstPartyTypeKind.ZodObject,
  //   }) as any;
  //   return merged;
  // }
  catchall(index) {
    return new _ZodObject({
      ...this._def,
      catchall: index
    });
  }
  pick(mask) {
    const shape = {};
    for (const key of util.objectKeys(mask)) {
      if (mask[key] && this.shape[key]) {
        shape[key] = this.shape[key];
      }
    }
    return new _ZodObject({
      ...this._def,
      shape: () => shape
    });
  }
  omit(mask) {
    const shape = {};
    for (const key of util.objectKeys(this.shape)) {
      if (!mask[key]) {
        shape[key] = this.shape[key];
      }
    }
    return new _ZodObject({
      ...this._def,
      shape: () => shape
    });
  }
  /**
   * @deprecated
   */
  deepPartial() {
    return deepPartialify(this);
  }
  partial(mask) {
    const newShape = {};
    for (const key of util.objectKeys(this.shape)) {
      const fieldSchema = this.shape[key];
      if (mask && !mask[key]) {
        newShape[key] = fieldSchema;
      } else {
        newShape[key] = fieldSchema.optional();
      }
    }
    return new _ZodObject({
      ...this._def,
      shape: () => newShape
    });
  }
  required(mask) {
    const newShape = {};
    for (const key of util.objectKeys(this.shape)) {
      if (mask && !mask[key]) {
        newShape[key] = this.shape[key];
      } else {
        const fieldSchema = this.shape[key];
        let newField = fieldSchema;
        while (newField instanceof ZodOptional) {
          newField = newField._def.innerType;
        }
        newShape[key] = newField;
      }
    }
    return new _ZodObject({
      ...this._def,
      shape: () => newShape
    });
  }
  keyof() {
    return createZodEnum(util.objectKeys(this.shape));
  }
};
ZodObject.create = (shape, params) => {
  return new ZodObject({
    shape: () => shape,
    unknownKeys: "strip",
    catchall: ZodNever.create(),
    typeName: ZodFirstPartyTypeKind.ZodObject,
    ...processCreateParams(params)
  });
};
ZodObject.strictCreate = (shape, params) => {
  return new ZodObject({
    shape: () => shape,
    unknownKeys: "strict",
    catchall: ZodNever.create(),
    typeName: ZodFirstPartyTypeKind.ZodObject,
    ...processCreateParams(params)
  });
};
ZodObject.lazycreate = (shape, params) => {
  return new ZodObject({
    shape,
    unknownKeys: "strip",
    catchall: ZodNever.create(),
    typeName: ZodFirstPartyTypeKind.ZodObject,
    ...processCreateParams(params)
  });
};
var ZodUnion = class extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    const options = this._def.options;
    function handleResults(results) {
      for (const result of results) {
        if (result.result.status === "valid") {
          return result.result;
        }
      }
      for (const result of results) {
        if (result.result.status === "dirty") {
          ctx.common.issues.push(...result.ctx.common.issues);
          return result.result;
        }
      }
      const unionErrors = results.map((result) => new ZodError(result.ctx.common.issues));
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_union,
        unionErrors
      });
      return INVALID;
    }
    if (ctx.common.async) {
      return Promise.all(options.map(async (option) => {
        const childCtx = {
          ...ctx,
          common: {
            ...ctx.common,
            issues: []
          },
          parent: null
        };
        return {
          result: await option._parseAsync({
            data: ctx.data,
            path: ctx.path,
            parent: childCtx
          }),
          ctx: childCtx
        };
      })).then(handleResults);
    } else {
      let dirty = void 0;
      const issues = [];
      for (const option of options) {
        const childCtx = {
          ...ctx,
          common: {
            ...ctx.common,
            issues: []
          },
          parent: null
        };
        const result = option._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: childCtx
        });
        if (result.status === "valid") {
          return result;
        } else if (result.status === "dirty" && !dirty) {
          dirty = { result, ctx: childCtx };
        }
        if (childCtx.common.issues.length) {
          issues.push(childCtx.common.issues);
        }
      }
      if (dirty) {
        ctx.common.issues.push(...dirty.ctx.common.issues);
        return dirty.result;
      }
      const unionErrors = issues.map((issues2) => new ZodError(issues2));
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_union,
        unionErrors
      });
      return INVALID;
    }
  }
  get options() {
    return this._def.options;
  }
};
ZodUnion.create = (types, params) => {
  return new ZodUnion({
    options: types,
    typeName: ZodFirstPartyTypeKind.ZodUnion,
    ...processCreateParams(params)
  });
};
var getDiscriminator = (type) => {
  if (type instanceof ZodLazy) {
    return getDiscriminator(type.schema);
  } else if (type instanceof ZodEffects) {
    return getDiscriminator(type.innerType());
  } else if (type instanceof ZodLiteral) {
    return [type.value];
  } else if (type instanceof ZodEnum) {
    return type.options;
  } else if (type instanceof ZodNativeEnum) {
    return util.objectValues(type.enum);
  } else if (type instanceof ZodDefault) {
    return getDiscriminator(type._def.innerType);
  } else if (type instanceof ZodUndefined) {
    return [void 0];
  } else if (type instanceof ZodNull) {
    return [null];
  } else if (type instanceof ZodOptional) {
    return [void 0, ...getDiscriminator(type.unwrap())];
  } else if (type instanceof ZodNullable) {
    return [null, ...getDiscriminator(type.unwrap())];
  } else if (type instanceof ZodBranded) {
    return getDiscriminator(type.unwrap());
  } else if (type instanceof ZodReadonly) {
    return getDiscriminator(type.unwrap());
  } else if (type instanceof ZodCatch) {
    return getDiscriminator(type._def.innerType);
  } else {
    return [];
  }
};
var ZodDiscriminatedUnion = class _ZodDiscriminatedUnion extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.object) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.object,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const discriminator = this.discriminator;
    const discriminatorValue = ctx.data[discriminator];
    const option = this.optionsMap.get(discriminatorValue);
    if (!option) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_union_discriminator,
        options: Array.from(this.optionsMap.keys()),
        path: [discriminator]
      });
      return INVALID;
    }
    if (ctx.common.async) {
      return option._parseAsync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      });
    } else {
      return option._parseSync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      });
    }
  }
  get discriminator() {
    return this._def.discriminator;
  }
  get options() {
    return this._def.options;
  }
  get optionsMap() {
    return this._def.optionsMap;
  }
  /**
   * The constructor of the discriminated union schema. Its behaviour is very similar to that of the normal z.union() constructor.
   * However, it only allows a union of objects, all of which need to share a discriminator property. This property must
   * have a different value for each object in the union.
   * @param discriminator the name of the discriminator property
   * @param types an array of object schemas
   * @param params
   */
  static create(discriminator, options, params) {
    const optionsMap = /* @__PURE__ */ new Map();
    for (const type of options) {
      const discriminatorValues = getDiscriminator(type.shape[discriminator]);
      if (!discriminatorValues.length) {
        throw new Error(`A discriminator value for key \`${discriminator}\` could not be extracted from all schema options`);
      }
      for (const value of discriminatorValues) {
        if (optionsMap.has(value)) {
          throw new Error(`Discriminator property ${String(discriminator)} has duplicate value ${String(value)}`);
        }
        optionsMap.set(value, type);
      }
    }
    return new _ZodDiscriminatedUnion({
      typeName: ZodFirstPartyTypeKind.ZodDiscriminatedUnion,
      discriminator,
      options,
      optionsMap,
      ...processCreateParams(params)
    });
  }
};
function mergeValues(a, b) {
  const aType = getParsedType(a);
  const bType = getParsedType(b);
  if (a === b) {
    return { valid: true, data: a };
  } else if (aType === ZodParsedType.object && bType === ZodParsedType.object) {
    const bKeys = util.objectKeys(b);
    const sharedKeys = util.objectKeys(a).filter((key) => bKeys.indexOf(key) !== -1);
    const newObj = { ...a, ...b };
    for (const key of sharedKeys) {
      const sharedValue = mergeValues(a[key], b[key]);
      if (!sharedValue.valid) {
        return { valid: false };
      }
      newObj[key] = sharedValue.data;
    }
    return { valid: true, data: newObj };
  } else if (aType === ZodParsedType.array && bType === ZodParsedType.array) {
    if (a.length !== b.length) {
      return { valid: false };
    }
    const newArray = [];
    for (let index = 0; index < a.length; index++) {
      const itemA = a[index];
      const itemB = b[index];
      const sharedValue = mergeValues(itemA, itemB);
      if (!sharedValue.valid) {
        return { valid: false };
      }
      newArray.push(sharedValue.data);
    }
    return { valid: true, data: newArray };
  } else if (aType === ZodParsedType.date && bType === ZodParsedType.date && +a === +b) {
    return { valid: true, data: a };
  } else {
    return { valid: false };
  }
}
var ZodIntersection = class extends ZodType {
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    const handleParsed = (parsedLeft, parsedRight) => {
      if (isAborted(parsedLeft) || isAborted(parsedRight)) {
        return INVALID;
      }
      const merged = mergeValues(parsedLeft.value, parsedRight.value);
      if (!merged.valid) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_intersection_types
        });
        return INVALID;
      }
      if (isDirty(parsedLeft) || isDirty(parsedRight)) {
        status.dirty();
      }
      return { status: status.value, value: merged.data };
    };
    if (ctx.common.async) {
      return Promise.all([
        this._def.left._parseAsync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        }),
        this._def.right._parseAsync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        })
      ]).then(([left, right]) => handleParsed(left, right));
    } else {
      return handleParsed(this._def.left._parseSync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      }), this._def.right._parseSync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      }));
    }
  }
};
ZodIntersection.create = (left, right, params) => {
  return new ZodIntersection({
    left,
    right,
    typeName: ZodFirstPartyTypeKind.ZodIntersection,
    ...processCreateParams(params)
  });
};
var ZodTuple = class _ZodTuple extends ZodType {
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.array) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.array,
        received: ctx.parsedType
      });
      return INVALID;
    }
    if (ctx.data.length < this._def.items.length) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.too_small,
        minimum: this._def.items.length,
        inclusive: true,
        exact: false,
        type: "array"
      });
      return INVALID;
    }
    const rest = this._def.rest;
    if (!rest && ctx.data.length > this._def.items.length) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.too_big,
        maximum: this._def.items.length,
        inclusive: true,
        exact: false,
        type: "array"
      });
      status.dirty();
    }
    const items = [...ctx.data].map((item, itemIndex) => {
      const schema = this._def.items[itemIndex] || this._def.rest;
      if (!schema)
        return null;
      return schema._parse(new ParseInputLazyPath(ctx, item, ctx.path, itemIndex));
    }).filter((x) => !!x);
    if (ctx.common.async) {
      return Promise.all(items).then((results) => {
        return ParseStatus.mergeArray(status, results);
      });
    } else {
      return ParseStatus.mergeArray(status, items);
    }
  }
  get items() {
    return this._def.items;
  }
  rest(rest) {
    return new _ZodTuple({
      ...this._def,
      rest
    });
  }
};
ZodTuple.create = (schemas, params) => {
  if (!Array.isArray(schemas)) {
    throw new Error("You must pass an array of schemas to z.tuple([ ... ])");
  }
  return new ZodTuple({
    items: schemas,
    typeName: ZodFirstPartyTypeKind.ZodTuple,
    rest: null,
    ...processCreateParams(params)
  });
};
var ZodRecord = class _ZodRecord extends ZodType {
  get keySchema() {
    return this._def.keyType;
  }
  get valueSchema() {
    return this._def.valueType;
  }
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.object) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.object,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const pairs = [];
    const keyType = this._def.keyType;
    const valueType = this._def.valueType;
    for (const key in ctx.data) {
      pairs.push({
        key: keyType._parse(new ParseInputLazyPath(ctx, key, ctx.path, key)),
        value: valueType._parse(new ParseInputLazyPath(ctx, ctx.data[key], ctx.path, key)),
        alwaysSet: key in ctx.data
      });
    }
    if (ctx.common.async) {
      return ParseStatus.mergeObjectAsync(status, pairs);
    } else {
      return ParseStatus.mergeObjectSync(status, pairs);
    }
  }
  get element() {
    return this._def.valueType;
  }
  static create(first, second, third) {
    if (second instanceof ZodType) {
      return new _ZodRecord({
        keyType: first,
        valueType: second,
        typeName: ZodFirstPartyTypeKind.ZodRecord,
        ...processCreateParams(third)
      });
    }
    return new _ZodRecord({
      keyType: ZodString.create(),
      valueType: first,
      typeName: ZodFirstPartyTypeKind.ZodRecord,
      ...processCreateParams(second)
    });
  }
};
var ZodMap = class extends ZodType {
  get keySchema() {
    return this._def.keyType;
  }
  get valueSchema() {
    return this._def.valueType;
  }
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.map) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.map,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const keyType = this._def.keyType;
    const valueType = this._def.valueType;
    const pairs = [...ctx.data.entries()].map(([key, value], index) => {
      return {
        key: keyType._parse(new ParseInputLazyPath(ctx, key, ctx.path, [index, "key"])),
        value: valueType._parse(new ParseInputLazyPath(ctx, value, ctx.path, [index, "value"]))
      };
    });
    if (ctx.common.async) {
      const finalMap = /* @__PURE__ */ new Map();
      return Promise.resolve().then(async () => {
        for (const pair of pairs) {
          const key = await pair.key;
          const value = await pair.value;
          if (key.status === "aborted" || value.status === "aborted") {
            return INVALID;
          }
          if (key.status === "dirty" || value.status === "dirty") {
            status.dirty();
          }
          finalMap.set(key.value, value.value);
        }
        return { status: status.value, value: finalMap };
      });
    } else {
      const finalMap = /* @__PURE__ */ new Map();
      for (const pair of pairs) {
        const key = pair.key;
        const value = pair.value;
        if (key.status === "aborted" || value.status === "aborted") {
          return INVALID;
        }
        if (key.status === "dirty" || value.status === "dirty") {
          status.dirty();
        }
        finalMap.set(key.value, value.value);
      }
      return { status: status.value, value: finalMap };
    }
  }
};
ZodMap.create = (keyType, valueType, params) => {
  return new ZodMap({
    valueType,
    keyType,
    typeName: ZodFirstPartyTypeKind.ZodMap,
    ...processCreateParams(params)
  });
};
var ZodSet = class _ZodSet extends ZodType {
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.set) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.set,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const def = this._def;
    if (def.minSize !== null) {
      if (ctx.data.size < def.minSize.value) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_small,
          minimum: def.minSize.value,
          type: "set",
          inclusive: true,
          exact: false,
          message: def.minSize.message
        });
        status.dirty();
      }
    }
    if (def.maxSize !== null) {
      if (ctx.data.size > def.maxSize.value) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_big,
          maximum: def.maxSize.value,
          type: "set",
          inclusive: true,
          exact: false,
          message: def.maxSize.message
        });
        status.dirty();
      }
    }
    const valueType = this._def.valueType;
    function finalizeSet(elements2) {
      const parsedSet = /* @__PURE__ */ new Set();
      for (const element of elements2) {
        if (element.status === "aborted")
          return INVALID;
        if (element.status === "dirty")
          status.dirty();
        parsedSet.add(element.value);
      }
      return { status: status.value, value: parsedSet };
    }
    const elements = [...ctx.data.values()].map((item, i) => valueType._parse(new ParseInputLazyPath(ctx, item, ctx.path, i)));
    if (ctx.common.async) {
      return Promise.all(elements).then((elements2) => finalizeSet(elements2));
    } else {
      return finalizeSet(elements);
    }
  }
  min(minSize, message) {
    return new _ZodSet({
      ...this._def,
      minSize: { value: minSize, message: errorUtil.toString(message) }
    });
  }
  max(maxSize, message) {
    return new _ZodSet({
      ...this._def,
      maxSize: { value: maxSize, message: errorUtil.toString(message) }
    });
  }
  size(size, message) {
    return this.min(size, message).max(size, message);
  }
  nonempty(message) {
    return this.min(1, message);
  }
};
ZodSet.create = (valueType, params) => {
  return new ZodSet({
    valueType,
    minSize: null,
    maxSize: null,
    typeName: ZodFirstPartyTypeKind.ZodSet,
    ...processCreateParams(params)
  });
};
var ZodFunction = class _ZodFunction extends ZodType {
  constructor() {
    super(...arguments);
    this.validate = this.implement;
  }
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.function) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.function,
        received: ctx.parsedType
      });
      return INVALID;
    }
    function makeArgsIssue(args, error) {
      return makeIssue({
        data: args,
        path: ctx.path,
        errorMaps: [ctx.common.contextualErrorMap, ctx.schemaErrorMap, getErrorMap(), en_default].filter((x) => !!x),
        issueData: {
          code: ZodIssueCode.invalid_arguments,
          argumentsError: error
        }
      });
    }
    function makeReturnsIssue(returns, error) {
      return makeIssue({
        data: returns,
        path: ctx.path,
        errorMaps: [ctx.common.contextualErrorMap, ctx.schemaErrorMap, getErrorMap(), en_default].filter((x) => !!x),
        issueData: {
          code: ZodIssueCode.invalid_return_type,
          returnTypeError: error
        }
      });
    }
    const params = { errorMap: ctx.common.contextualErrorMap };
    const fn = ctx.data;
    if (this._def.returns instanceof ZodPromise) {
      const me = this;
      return OK(async function(...args) {
        const error = new ZodError([]);
        const parsedArgs = await me._def.args.parseAsync(args, params).catch((e) => {
          error.addIssue(makeArgsIssue(args, e));
          throw error;
        });
        const result = await Reflect.apply(fn, this, parsedArgs);
        const parsedReturns = await me._def.returns._def.type.parseAsync(result, params).catch((e) => {
          error.addIssue(makeReturnsIssue(result, e));
          throw error;
        });
        return parsedReturns;
      });
    } else {
      const me = this;
      return OK(function(...args) {
        const parsedArgs = me._def.args.safeParse(args, params);
        if (!parsedArgs.success) {
          throw new ZodError([makeArgsIssue(args, parsedArgs.error)]);
        }
        const result = Reflect.apply(fn, this, parsedArgs.data);
        const parsedReturns = me._def.returns.safeParse(result, params);
        if (!parsedReturns.success) {
          throw new ZodError([makeReturnsIssue(result, parsedReturns.error)]);
        }
        return parsedReturns.data;
      });
    }
  }
  parameters() {
    return this._def.args;
  }
  returnType() {
    return this._def.returns;
  }
  args(...items) {
    return new _ZodFunction({
      ...this._def,
      args: ZodTuple.create(items).rest(ZodUnknown.create())
    });
  }
  returns(returnType) {
    return new _ZodFunction({
      ...this._def,
      returns: returnType
    });
  }
  implement(func) {
    const validatedFunc = this.parse(func);
    return validatedFunc;
  }
  strictImplement(func) {
    const validatedFunc = this.parse(func);
    return validatedFunc;
  }
  static create(args, returns, params) {
    return new _ZodFunction({
      args: args ? args : ZodTuple.create([]).rest(ZodUnknown.create()),
      returns: returns || ZodUnknown.create(),
      typeName: ZodFirstPartyTypeKind.ZodFunction,
      ...processCreateParams(params)
    });
  }
};
var ZodLazy = class extends ZodType {
  get schema() {
    return this._def.getter();
  }
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    const lazySchema = this._def.getter();
    return lazySchema._parse({ data: ctx.data, path: ctx.path, parent: ctx });
  }
};
ZodLazy.create = (getter, params) => {
  return new ZodLazy({
    getter,
    typeName: ZodFirstPartyTypeKind.ZodLazy,
    ...processCreateParams(params)
  });
};
var ZodLiteral = class extends ZodType {
  _parse(input) {
    if (input.data !== this._def.value) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        received: ctx.data,
        code: ZodIssueCode.invalid_literal,
        expected: this._def.value
      });
      return INVALID;
    }
    return { status: "valid", value: input.data };
  }
  get value() {
    return this._def.value;
  }
};
ZodLiteral.create = (value, params) => {
  return new ZodLiteral({
    value,
    typeName: ZodFirstPartyTypeKind.ZodLiteral,
    ...processCreateParams(params)
  });
};
function createZodEnum(values, params) {
  return new ZodEnum({
    values,
    typeName: ZodFirstPartyTypeKind.ZodEnum,
    ...processCreateParams(params)
  });
}
var ZodEnum = class _ZodEnum extends ZodType {
  _parse(input) {
    if (typeof input.data !== "string") {
      const ctx = this._getOrReturnCtx(input);
      const expectedValues = this._def.values;
      addIssueToContext(ctx, {
        expected: util.joinValues(expectedValues),
        received: ctx.parsedType,
        code: ZodIssueCode.invalid_type
      });
      return INVALID;
    }
    if (!this._cache) {
      this._cache = new Set(this._def.values);
    }
    if (!this._cache.has(input.data)) {
      const ctx = this._getOrReturnCtx(input);
      const expectedValues = this._def.values;
      addIssueToContext(ctx, {
        received: ctx.data,
        code: ZodIssueCode.invalid_enum_value,
        options: expectedValues
      });
      return INVALID;
    }
    return OK(input.data);
  }
  get options() {
    return this._def.values;
  }
  get enum() {
    const enumValues = {};
    for (const val of this._def.values) {
      enumValues[val] = val;
    }
    return enumValues;
  }
  get Values() {
    const enumValues = {};
    for (const val of this._def.values) {
      enumValues[val] = val;
    }
    return enumValues;
  }
  get Enum() {
    const enumValues = {};
    for (const val of this._def.values) {
      enumValues[val] = val;
    }
    return enumValues;
  }
  extract(values, newDef = this._def) {
    return _ZodEnum.create(values, {
      ...this._def,
      ...newDef
    });
  }
  exclude(values, newDef = this._def) {
    return _ZodEnum.create(this.options.filter((opt2) => !values.includes(opt2)), {
      ...this._def,
      ...newDef
    });
  }
};
ZodEnum.create = createZodEnum;
var ZodNativeEnum = class extends ZodType {
  _parse(input) {
    const nativeEnumValues = util.getValidEnumValues(this._def.values);
    const ctx = this._getOrReturnCtx(input);
    if (ctx.parsedType !== ZodParsedType.string && ctx.parsedType !== ZodParsedType.number) {
      const expectedValues = util.objectValues(nativeEnumValues);
      addIssueToContext(ctx, {
        expected: util.joinValues(expectedValues),
        received: ctx.parsedType,
        code: ZodIssueCode.invalid_type
      });
      return INVALID;
    }
    if (!this._cache) {
      this._cache = new Set(util.getValidEnumValues(this._def.values));
    }
    if (!this._cache.has(input.data)) {
      const expectedValues = util.objectValues(nativeEnumValues);
      addIssueToContext(ctx, {
        received: ctx.data,
        code: ZodIssueCode.invalid_enum_value,
        options: expectedValues
      });
      return INVALID;
    }
    return OK(input.data);
  }
  get enum() {
    return this._def.values;
  }
};
ZodNativeEnum.create = (values, params) => {
  return new ZodNativeEnum({
    values,
    typeName: ZodFirstPartyTypeKind.ZodNativeEnum,
    ...processCreateParams(params)
  });
};
var ZodPromise = class extends ZodType {
  unwrap() {
    return this._def.type;
  }
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.promise && ctx.common.async === false) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.promise,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const promisified = ctx.parsedType === ZodParsedType.promise ? ctx.data : Promise.resolve(ctx.data);
    return OK(promisified.then((data) => {
      return this._def.type.parseAsync(data, {
        path: ctx.path,
        errorMap: ctx.common.contextualErrorMap
      });
    }));
  }
};
ZodPromise.create = (schema, params) => {
  return new ZodPromise({
    type: schema,
    typeName: ZodFirstPartyTypeKind.ZodPromise,
    ...processCreateParams(params)
  });
};
var ZodEffects = class extends ZodType {
  innerType() {
    return this._def.schema;
  }
  sourceType() {
    return this._def.schema._def.typeName === ZodFirstPartyTypeKind.ZodEffects ? this._def.schema.sourceType() : this._def.schema;
  }
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    const effect = this._def.effect || null;
    const checkCtx = {
      addIssue: (arg) => {
        addIssueToContext(ctx, arg);
        if (arg.fatal) {
          status.abort();
        } else {
          status.dirty();
        }
      },
      get path() {
        return ctx.path;
      }
    };
    checkCtx.addIssue = checkCtx.addIssue.bind(checkCtx);
    if (effect.type === "preprocess") {
      const processed = effect.transform(ctx.data, checkCtx);
      if (ctx.common.async) {
        return Promise.resolve(processed).then(async (processed2) => {
          if (status.value === "aborted")
            return INVALID;
          const result = await this._def.schema._parseAsync({
            data: processed2,
            path: ctx.path,
            parent: ctx
          });
          if (result.status === "aborted")
            return INVALID;
          if (result.status === "dirty")
            return DIRTY(result.value);
          if (status.value === "dirty")
            return DIRTY(result.value);
          return result;
        });
      } else {
        if (status.value === "aborted")
          return INVALID;
        const result = this._def.schema._parseSync({
          data: processed,
          path: ctx.path,
          parent: ctx
        });
        if (result.status === "aborted")
          return INVALID;
        if (result.status === "dirty")
          return DIRTY(result.value);
        if (status.value === "dirty")
          return DIRTY(result.value);
        return result;
      }
    }
    if (effect.type === "refinement") {
      const executeRefinement = (acc) => {
        const result = effect.refinement(acc, checkCtx);
        if (ctx.common.async) {
          return Promise.resolve(result);
        }
        if (result instanceof Promise) {
          throw new Error("Async refinement encountered during synchronous parse operation. Use .parseAsync instead.");
        }
        return acc;
      };
      if (ctx.common.async === false) {
        const inner = this._def.schema._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        });
        if (inner.status === "aborted")
          return INVALID;
        if (inner.status === "dirty")
          status.dirty();
        executeRefinement(inner.value);
        return { status: status.value, value: inner.value };
      } else {
        return this._def.schema._parseAsync({ data: ctx.data, path: ctx.path, parent: ctx }).then((inner) => {
          if (inner.status === "aborted")
            return INVALID;
          if (inner.status === "dirty")
            status.dirty();
          return executeRefinement(inner.value).then(() => {
            return { status: status.value, value: inner.value };
          });
        });
      }
    }
    if (effect.type === "transform") {
      if (ctx.common.async === false) {
        const base = this._def.schema._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        });
        if (!isValid(base))
          return INVALID;
        const result = effect.transform(base.value, checkCtx);
        if (result instanceof Promise) {
          throw new Error(`Asynchronous transform encountered during synchronous parse operation. Use .parseAsync instead.`);
        }
        return { status: status.value, value: result };
      } else {
        return this._def.schema._parseAsync({ data: ctx.data, path: ctx.path, parent: ctx }).then((base) => {
          if (!isValid(base))
            return INVALID;
          return Promise.resolve(effect.transform(base.value, checkCtx)).then((result) => ({
            status: status.value,
            value: result
          }));
        });
      }
    }
    util.assertNever(effect);
  }
};
ZodEffects.create = (schema, effect, params) => {
  return new ZodEffects({
    schema,
    typeName: ZodFirstPartyTypeKind.ZodEffects,
    effect,
    ...processCreateParams(params)
  });
};
ZodEffects.createWithPreprocess = (preprocess, schema, params) => {
  return new ZodEffects({
    schema,
    effect: { type: "preprocess", transform: preprocess },
    typeName: ZodFirstPartyTypeKind.ZodEffects,
    ...processCreateParams(params)
  });
};
var ZodOptional = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType === ZodParsedType.undefined) {
      return OK(void 0);
    }
    return this._def.innerType._parse(input);
  }
  unwrap() {
    return this._def.innerType;
  }
};
ZodOptional.create = (type, params) => {
  return new ZodOptional({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodOptional,
    ...processCreateParams(params)
  });
};
var ZodNullable = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType === ZodParsedType.null) {
      return OK(null);
    }
    return this._def.innerType._parse(input);
  }
  unwrap() {
    return this._def.innerType;
  }
};
ZodNullable.create = (type, params) => {
  return new ZodNullable({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodNullable,
    ...processCreateParams(params)
  });
};
var ZodDefault = class extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    let data = ctx.data;
    if (ctx.parsedType === ZodParsedType.undefined) {
      data = this._def.defaultValue();
    }
    return this._def.innerType._parse({
      data,
      path: ctx.path,
      parent: ctx
    });
  }
  removeDefault() {
    return this._def.innerType;
  }
};
ZodDefault.create = (type, params) => {
  return new ZodDefault({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodDefault,
    defaultValue: typeof params.default === "function" ? params.default : () => params.default,
    ...processCreateParams(params)
  });
};
var ZodCatch = class extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    const newCtx = {
      ...ctx,
      common: {
        ...ctx.common,
        issues: []
      }
    };
    const result = this._def.innerType._parse({
      data: newCtx.data,
      path: newCtx.path,
      parent: {
        ...newCtx
      }
    });
    if (isAsync(result)) {
      return result.then((result2) => {
        return {
          status: "valid",
          value: result2.status === "valid" ? result2.value : this._def.catchValue({
            get error() {
              return new ZodError(newCtx.common.issues);
            },
            input: newCtx.data
          })
        };
      });
    } else {
      return {
        status: "valid",
        value: result.status === "valid" ? result.value : this._def.catchValue({
          get error() {
            return new ZodError(newCtx.common.issues);
          },
          input: newCtx.data
        })
      };
    }
  }
  removeCatch() {
    return this._def.innerType;
  }
};
ZodCatch.create = (type, params) => {
  return new ZodCatch({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodCatch,
    catchValue: typeof params.catch === "function" ? params.catch : () => params.catch,
    ...processCreateParams(params)
  });
};
var ZodNaN = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.nan) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.nan,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return { status: "valid", value: input.data };
  }
};
ZodNaN.create = (params) => {
  return new ZodNaN({
    typeName: ZodFirstPartyTypeKind.ZodNaN,
    ...processCreateParams(params)
  });
};
var BRAND = /* @__PURE__ */ Symbol("zod_brand");
var ZodBranded = class extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    const data = ctx.data;
    return this._def.type._parse({
      data,
      path: ctx.path,
      parent: ctx
    });
  }
  unwrap() {
    return this._def.type;
  }
};
var ZodPipeline = class _ZodPipeline extends ZodType {
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.common.async) {
      const handleAsync = async () => {
        const inResult = await this._def.in._parseAsync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        });
        if (inResult.status === "aborted")
          return INVALID;
        if (inResult.status === "dirty") {
          status.dirty();
          return DIRTY(inResult.value);
        } else {
          return this._def.out._parseAsync({
            data: inResult.value,
            path: ctx.path,
            parent: ctx
          });
        }
      };
      return handleAsync();
    } else {
      const inResult = this._def.in._parseSync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      });
      if (inResult.status === "aborted")
        return INVALID;
      if (inResult.status === "dirty") {
        status.dirty();
        return {
          status: "dirty",
          value: inResult.value
        };
      } else {
        return this._def.out._parseSync({
          data: inResult.value,
          path: ctx.path,
          parent: ctx
        });
      }
    }
  }
  static create(a, b) {
    return new _ZodPipeline({
      in: a,
      out: b,
      typeName: ZodFirstPartyTypeKind.ZodPipeline
    });
  }
};
var ZodReadonly = class extends ZodType {
  _parse(input) {
    const result = this._def.innerType._parse(input);
    const freeze = (data) => {
      if (isValid(data)) {
        data.value = Object.freeze(data.value);
      }
      return data;
    };
    return isAsync(result) ? result.then((data) => freeze(data)) : freeze(result);
  }
  unwrap() {
    return this._def.innerType;
  }
};
ZodReadonly.create = (type, params) => {
  return new ZodReadonly({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodReadonly,
    ...processCreateParams(params)
  });
};
function cleanParams(params, data) {
  const p = typeof params === "function" ? params(data) : typeof params === "string" ? { message: params } : params;
  const p2 = typeof p === "string" ? { message: p } : p;
  return p2;
}
function custom(check, _params = {}, fatal) {
  if (check)
    return ZodAny.create().superRefine((data, ctx) => {
      const r = check(data);
      if (r instanceof Promise) {
        return r.then((r2) => {
          if (!r2) {
            const params = cleanParams(_params, data);
            const _fatal = params.fatal ?? fatal ?? true;
            ctx.addIssue({ code: "custom", ...params, fatal: _fatal });
          }
        });
      }
      if (!r) {
        const params = cleanParams(_params, data);
        const _fatal = params.fatal ?? fatal ?? true;
        ctx.addIssue({ code: "custom", ...params, fatal: _fatal });
      }
      return;
    });
  return ZodAny.create();
}
var late = {
  object: ZodObject.lazycreate
};
var ZodFirstPartyTypeKind;
(function(ZodFirstPartyTypeKind2) {
  ZodFirstPartyTypeKind2["ZodString"] = "ZodString";
  ZodFirstPartyTypeKind2["ZodNumber"] = "ZodNumber";
  ZodFirstPartyTypeKind2["ZodNaN"] = "ZodNaN";
  ZodFirstPartyTypeKind2["ZodBigInt"] = "ZodBigInt";
  ZodFirstPartyTypeKind2["ZodBoolean"] = "ZodBoolean";
  ZodFirstPartyTypeKind2["ZodDate"] = "ZodDate";
  ZodFirstPartyTypeKind2["ZodSymbol"] = "ZodSymbol";
  ZodFirstPartyTypeKind2["ZodUndefined"] = "ZodUndefined";
  ZodFirstPartyTypeKind2["ZodNull"] = "ZodNull";
  ZodFirstPartyTypeKind2["ZodAny"] = "ZodAny";
  ZodFirstPartyTypeKind2["ZodUnknown"] = "ZodUnknown";
  ZodFirstPartyTypeKind2["ZodNever"] = "ZodNever";
  ZodFirstPartyTypeKind2["ZodVoid"] = "ZodVoid";
  ZodFirstPartyTypeKind2["ZodArray"] = "ZodArray";
  ZodFirstPartyTypeKind2["ZodObject"] = "ZodObject";
  ZodFirstPartyTypeKind2["ZodUnion"] = "ZodUnion";
  ZodFirstPartyTypeKind2["ZodDiscriminatedUnion"] = "ZodDiscriminatedUnion";
  ZodFirstPartyTypeKind2["ZodIntersection"] = "ZodIntersection";
  ZodFirstPartyTypeKind2["ZodTuple"] = "ZodTuple";
  ZodFirstPartyTypeKind2["ZodRecord"] = "ZodRecord";
  ZodFirstPartyTypeKind2["ZodMap"] = "ZodMap";
  ZodFirstPartyTypeKind2["ZodSet"] = "ZodSet";
  ZodFirstPartyTypeKind2["ZodFunction"] = "ZodFunction";
  ZodFirstPartyTypeKind2["ZodLazy"] = "ZodLazy";
  ZodFirstPartyTypeKind2["ZodLiteral"] = "ZodLiteral";
  ZodFirstPartyTypeKind2["ZodEnum"] = "ZodEnum";
  ZodFirstPartyTypeKind2["ZodEffects"] = "ZodEffects";
  ZodFirstPartyTypeKind2["ZodNativeEnum"] = "ZodNativeEnum";
  ZodFirstPartyTypeKind2["ZodOptional"] = "ZodOptional";
  ZodFirstPartyTypeKind2["ZodNullable"] = "ZodNullable";
  ZodFirstPartyTypeKind2["ZodDefault"] = "ZodDefault";
  ZodFirstPartyTypeKind2["ZodCatch"] = "ZodCatch";
  ZodFirstPartyTypeKind2["ZodPromise"] = "ZodPromise";
  ZodFirstPartyTypeKind2["ZodBranded"] = "ZodBranded";
  ZodFirstPartyTypeKind2["ZodPipeline"] = "ZodPipeline";
  ZodFirstPartyTypeKind2["ZodReadonly"] = "ZodReadonly";
})(ZodFirstPartyTypeKind || (ZodFirstPartyTypeKind = {}));
var instanceOfType = (cls, params = {
  message: `Input not instance of ${cls.name}`
}) => custom((data) => data instanceof cls, params);
var stringType = ZodString.create;
var numberType = ZodNumber.create;
var nanType = ZodNaN.create;
var bigIntType = ZodBigInt.create;
var booleanType = ZodBoolean.create;
var dateType = ZodDate.create;
var symbolType = ZodSymbol.create;
var undefinedType = ZodUndefined.create;
var nullType = ZodNull.create;
var anyType = ZodAny.create;
var unknownType = ZodUnknown.create;
var neverType = ZodNever.create;
var voidType = ZodVoid.create;
var arrayType = ZodArray.create;
var objectType = ZodObject.create;
var strictObjectType = ZodObject.strictCreate;
var unionType = ZodUnion.create;
var discriminatedUnionType = ZodDiscriminatedUnion.create;
var intersectionType = ZodIntersection.create;
var tupleType = ZodTuple.create;
var recordType = ZodRecord.create;
var mapType = ZodMap.create;
var setType = ZodSet.create;
var functionType = ZodFunction.create;
var lazyType = ZodLazy.create;
var literalType = ZodLiteral.create;
var enumType = ZodEnum.create;
var nativeEnumType = ZodNativeEnum.create;
var promiseType = ZodPromise.create;
var effectsType = ZodEffects.create;
var optionalType = ZodOptional.create;
var nullableType = ZodNullable.create;
var preprocessType = ZodEffects.createWithPreprocess;
var pipelineType = ZodPipeline.create;
var ostring = () => stringType().optional();
var onumber = () => numberType().optional();
var oboolean = () => booleanType().optional();
var coerce = {
  string: ((arg) => ZodString.create({ ...arg, coerce: true })),
  number: ((arg) => ZodNumber.create({ ...arg, coerce: true })),
  boolean: ((arg) => ZodBoolean.create({
    ...arg,
    coerce: true
  })),
  bigint: ((arg) => ZodBigInt.create({ ...arg, coerce: true })),
  date: ((arg) => ZodDate.create({ ...arg, coerce: true }))
};
var NEVER = INVALID;

// server/src/core.ts
import { DatabaseSync } from "node:sqlite";
import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";

// server/db/001_init.sql
var init_default = "-- EduCRM runtime schema (SQLite). The PostgreSQL target schema with row-level\n-- security is in database/postgres/. Times are ISO-8601 UTC text.\nCREATE TABLE teams (id TEXT PRIMARY KEY, name TEXT NOT NULL UNIQUE);\nCREATE TABLE campuses (id TEXT PRIMARY KEY, name TEXT NOT NULL UNIQUE);\nCREATE TABLE programmes (id TEXT PRIMARY KEY, code TEXT NOT NULL UNIQUE, name TEXT NOT NULL);\nCREATE TABLE users (\n  id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL,\n  role TEXT NOT NULL CHECK (role IN ('counsellor','team_lead','manager','it_admin','privacy_officer')),\n  team_id TEXT REFERENCES teams(id), active INTEGER NOT NULL DEFAULT 1,\n  available INTEGER NOT NULL DEFAULT 1, capacity INTEGER NOT NULL DEFAULT 40 CHECK (capacity > 0),\n  password_hash TEXT NOT NULL, totp_enc TEXT, totp_enabled INTEGER NOT NULL DEFAULT 0, totp_last_step INTEGER NOT NULL DEFAULT 0,\n  failed_count INTEGER NOT NULL DEFAULT 0, locked_until TEXT, created_at TEXT NOT NULL);\nCREATE TABLE user_programmes (user_id TEXT NOT NULL REFERENCES users(id), programme_id TEXT NOT NULL REFERENCES programmes(id), PRIMARY KEY (user_id, programme_id));\nCREATE TABLE user_campuses (user_id TEXT NOT NULL REFERENCES users(id), campus_id TEXT NOT NULL REFERENCES campuses(id), PRIMARY KEY (user_id, campus_id));\nCREATE TABLE user_languages (user_id TEXT NOT NULL REFERENCES users(id), language TEXT NOT NULL, PRIMARY KEY (user_id, language));\n\nCREATE TABLE devices (id TEXT PRIMARY KEY, name TEXT NOT NULL, public_jwk TEXT NOT NULL,\n  status TEXT NOT NULL CHECK (status IN ('active','revoked')), enrolled_at TEXT NOT NULL, last_seen_at TEXT, code_id TEXT);\nCREATE TABLE enrol_codes (id TEXT PRIMARY KEY, code_hash TEXT NOT NULL UNIQUE, label TEXT NOT NULL, created_by TEXT REFERENCES users(id),\n  created_at TEXT NOT NULL, expires_at TEXT NOT NULL, used_at TEXT);\nCREATE TABLE auth_challenges (nonce TEXT PRIMARY KEY, device_id TEXT NOT NULL REFERENCES devices(id), expires_at TEXT NOT NULL);\nCREATE TABLE sessions (id_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), device_id TEXT NOT NULL REFERENCES devices(id),\n  csrf TEXT NOT NULL, ip TEXT NOT NULL, created_at TEXT NOT NULL, last_seen_at TEXT NOT NULL, expires_at TEXT NOT NULL, revoked_at TEXT);\nCREATE INDEX sessions_user ON sessions(user_id, revoked_at);\n\nCREATE TABLE students (id TEXT PRIMARY KEY, ref TEXT NOT NULL UNIQUE, name TEXT NOT NULL,\n  programme_id TEXT REFERENCES programmes(id), campus_id TEXT REFERENCES campuses(id),\n  source TEXT NOT NULL, language TEXT NOT NULL DEFAULT 'English',\n  stage TEXT NOT NULL DEFAULT 'new' CHECK (stage IN ('new','contacted','counselling_scheduled','counselling_completed','application_started','application_submitted','under_review','admitted','enrolled','closed')),\n  stage_since TEXT NOT NULL, priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('high','normal','low')),\n  owner_id TEXT REFERENCES users(id), first_response_at TEXT, last_interaction_at TEXT NOT NULL,\n  legal_hold INTEGER NOT NULL DEFAULT 0, merged_into TEXT REFERENCES students(id), erased_at TEXT,\n  version INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);\nCREATE INDEX students_owner ON students(owner_id, stage);\nCREATE INDEX students_created ON students(created_at);\n-- Contact identifiers live apart from the operational record, encrypted (AES-256-GCM).\n-- *_bidx are keyed HMAC blind indexes: they allow exact matching without storing plaintext.\nCREATE TABLE student_identity (student_id TEXT PRIMARY KEY REFERENCES students(id),\n  phone_enc TEXT, email_enc TEXT, phone_bidx TEXT, email_bidx TEXT, phone_mask TEXT, email_mask TEXT);\nCREATE INDEX identity_phone ON student_identity(phone_bidx);\nCREATE INDEX identity_email ON student_identity(email_bidx);\nCREATE TABLE user_conflicts (user_id TEXT NOT NULL REFERENCES users(id), student_id TEXT NOT NULL REFERENCES students(id), reason TEXT NOT NULL, PRIMARY KEY (user_id, student_id));\n\nCREATE TABLE assignments (id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES students(id), from_user TEXT REFERENCES users(id),\n  to_user TEXT NOT NULL REFERENCES users(id), mode TEXT NOT NULL CHECK (mode IN ('suggested','override','self')),\n  reason TEXT NOT NULL, factors TEXT NOT NULL DEFAULT '{}', by_user TEXT REFERENCES users(id), at TEXT NOT NULL);\nCREATE INDEX assignments_student ON assignments(student_id, at);\nCREATE TABLE reassign_requests (id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES students(id), requested_by TEXT NOT NULL REFERENCES users(id),\n  reason TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','approved','declined')), at TEXT NOT NULL, resolved_by TEXT REFERENCES users(id), resolved_at TEXT);\nCREATE UNIQUE INDEX one_open_reassign ON reassign_requests(student_id) WHERE status = 'open';\nCREATE TABLE stage_history (id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES students(id), from_stage TEXT, to_stage TEXT NOT NULL,\n  reason TEXT, by_user TEXT REFERENCES users(id), at TEXT NOT NULL);\nCREATE INDEX stage_history_student ON stage_history(student_id, at);\nCREATE TABLE notes (id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES students(id), author_id TEXT NOT NULL REFERENCES users(id), body TEXT NOT NULL, at TEXT NOT NULL);\nCREATE TABLE application_items (student_id TEXT NOT NULL REFERENCES students(id), item TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0, updated_at TEXT, updated_by TEXT REFERENCES users(id), PRIMARY KEY (student_id, item));\n\nCREATE TABLE interactions (id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES students(id),\n  channel TEXT NOT NULL CHECK (channel IN ('phone','whatsapp','sms','email','website','chat','video','walk_in')),\n  direction TEXT NOT NULL CHECK (direction IN ('inbound','outbound')), kind TEXT NOT NULL, body TEXT NOT NULL,\n  author_id TEXT REFERENCES users(id), occurred_at TEXT NOT NULL, read_at TEXT,\n  delivery TEXT CHECK (delivery IN ('queued','sent','delivered','failed')), simulated INTEGER NOT NULL DEFAULT 0, gateway_event_id TEXT);\nCREATE INDEX interactions_student ON interactions(student_id, occurred_at);\nCREATE TABLE gateway_events (id TEXT PRIMARY KEY, provider TEXT NOT NULL, channel TEXT NOT NULL, event_id TEXT NOT NULL,\n  received_at TEXT NOT NULL, status TEXT NOT NULL CHECK (status IN ('accepted','processed','retry','needs_review','dead_letter')),\n  attempts INTEGER NOT NULL DEFAULT 0, next_at TEXT, error TEXT, event_enc TEXT NOT NULL, student_id TEXT REFERENCES students(id), simulated INTEGER NOT NULL DEFAULT 0,\n  UNIQUE (provider, event_id));\nCREATE TABLE gateway_counters (channel TEXT NOT NULL, outcome TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, last_at TEXT, PRIMARY KEY (channel, outcome));\nCREATE TABLE outbox (id TEXT PRIMARY KEY, interaction_id TEXT NOT NULL UNIQUE REFERENCES interactions(id), channel TEXT NOT NULL,\n  status TEXT NOT NULL CHECK (status IN ('queued','sent','failed')), attempts INTEGER NOT NULL DEFAULT 0, next_at TEXT NOT NULL, error TEXT);\nCREATE TABLE chat_sessions (token_hash TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES students(id), created_at TEXT NOT NULL, expires_at TEXT NOT NULL);\n\nCREATE TABLE followups (id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES students(id), owner_id TEXT REFERENCES users(id),\n  type TEXT NOT NULL, priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('high','normal','low')), due_at TEXT NOT NULL, note TEXT,\n  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','completed','cancelled')), outcome TEXT, completed_at TEXT, created_by TEXT REFERENCES users(id), created_at TEXT NOT NULL);\nCREATE INDEX followups_due ON followups(status, due_at);\nCREATE INDEX followups_student ON followups(student_id);\nCREATE TABLE duplicates (id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES students(id), candidate_id TEXT NOT NULL REFERENCES students(id),\n  score INTEGER NOT NULL, reasons TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','merged','distinct')),\n  created_at TEXT NOT NULL, resolved_by TEXT REFERENCES users(id), resolved_at TEXT, resolution TEXT, UNIQUE (student_id, candidate_id));\n\nCREATE TABLE preferences (id INTEGER PRIMARY KEY AUTOINCREMENT, student_id TEXT NOT NULL REFERENCES students(id), channel TEXT NOT NULL,\n  purpose TEXT NOT NULL CHECK (purpose IN ('admission','marketing')), status TEXT NOT NULL CHECK (status IN ('allowed','opted_out')),\n  source TEXT NOT NULL, recorded_by TEXT REFERENCES users(id), recorded_at TEXT NOT NULL);\nCREATE INDEX preferences_student ON preferences(student_id, channel, purpose, id);\nCREATE TABLE notices (id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES students(id), version TEXT NOT NULL, language TEXT NOT NULL, given_via TEXT NOT NULL, at TEXT NOT NULL);\nCREATE TABLE privacy_requests (id TEXT PRIMARY KEY, ref TEXT NOT NULL UNIQUE, student_id TEXT NOT NULL REFERENCES students(id),\n  type TEXT NOT NULL CHECK (type IN ('access','correction','erasure','opt_out')), detail TEXT NOT NULL,\n  status TEXT NOT NULL DEFAULT 'received' CHECK (status IN ('received','in_review','completed','declined')), identity_verified INTEGER NOT NULL DEFAULT 0,\n  owner_id TEXT REFERENCES users(id), received_at TEXT NOT NULL, due_at TEXT NOT NULL, closed_at TEXT, resolution TEXT, version INTEGER NOT NULL DEFAULT 1);\nCREATE TABLE privacy_events (id TEXT PRIMARY KEY, request_id TEXT NOT NULL REFERENCES privacy_requests(id), what TEXT NOT NULL, by_user TEXT REFERENCES users(id), at TEXT NOT NULL);\n\nCREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);\nCREATE TABLE idempotency (key TEXT PRIMARY KEY, response TEXT NOT NULL, at TEXT NOT NULL);\nCREATE TABLE counters (name TEXT PRIMARY KEY, n INTEGER NOT NULL);\nCREATE TABLE audit_events (seq INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT NOT NULL, actor_id TEXT, actor TEXT NOT NULL, role TEXT NOT NULL,\n  action TEXT NOT NULL, target_type TEXT NOT NULL, target TEXT NOT NULL, result TEXT NOT NULL CHECK (result IN ('allowed','denied','alert')),\n  reason TEXT, ip TEXT, device_id TEXT, prev_hash TEXT NOT NULL, hash TEXT NOT NULL);\nCREATE INDEX audit_target ON audit_events(target, seq);\nCREATE INDEX audit_result ON audit_events(result, at);\nCREATE TRIGGER audit_no_update BEFORE UPDATE ON audit_events BEGIN SELECT RAISE(ABORT, 'audit_events is append-only'); END;\nCREATE TRIGGER audit_no_delete BEFORE DELETE ON audit_events BEGIN SELECT RAISE(ABORT, 'audit_events is append-only'); END;\n";

// server/src/core.ts
var env = process.env;
var demo = process.argv.includes("--demo") || env.DEMO_MODE === "true";
var config = {
  demo,
  port: Number(env.PORT ?? 4100),
  host: env.HOST ?? "127.0.0.1",
  dataDir: path.resolve(env.DATA_DIR ?? "data"),
  trustProxy: env.TRUST_PROXY === "true",
  publicOrigin: env.PUBLIC_ORIGIN ?? "",
  secureCookies: env.SECURE_COOKIES === "true" || !!env.TLS_CERT || (env.PUBLIC_ORIGIN ?? "").startsWith("https://"),
  officeCidrs: (env.OFFICE_CIDRS ?? "127.0.0.0/8,::1/128").split(",").map((s) => s.trim()).filter(Boolean),
  tlsCert: env.TLS_CERT,
  tlsKey: env.TLS_KEY,
  idleMinutes: 30,
  sessionHours: 8,
  pageMax: 50,
  revealPerHour: 15,
  profilesPerHour: 120
};
var HttpError = class extends Error {
  constructor(status, code, message, fields, extra) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
    this.extra = extra;
  }
  status;
  code;
  fields;
  extra;
};
var bad = (message, fields) => new HttpError(422, "invalid", message, fields);
var notFound = () => new HttpError(404, "not_found", "That record does not exist or is not in your scope.");
var forbidden = (m = "Your role does not allow this action.") => new HttpError(403, "forbidden", m);
var conflict = (m = "Someone else changed this record. Reload it and try again.") => new HttpError(409, "conflict", m);
function masterKey() {
  if (env.EDUCRM_DATA_KEY) {
    const k = Buffer.from(env.EDUCRM_DATA_KEY, "hex");
    if (k.length !== 32) throw new Error("EDUCRM_DATA_KEY must be 64 hexadecimal characters.");
    return k;
  }
  if (!demo) throw new Error("EDUCRM_DATA_KEY is required outside demo mode. See .env.example.");
  const f = path.join(config.dataDir, "demo-key");
  if (!fs.existsSync(f)) fs.writeFileSync(f, crypto.randomBytes(32).toString("hex"), { mode: 384 });
  return Buffer.from(fs.readFileSync(f, "utf8").trim(), "hex");
}
fs.mkdirSync(config.dataDir, { recursive: true });
var master = masterKey();
var derive = (label) => Buffer.from(crypto.hkdfSync("sha256", master, "educrm", label, 32));
var encKey = derive("identity-encryption");
var idxKey = derive("identity-blind-index");
var auditKey = derive("audit-chain");
function encrypt(text2) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", encKey, iv);
  const body = Buffer.concat([c.update(text2, "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]).toString("base64");
}
function decrypt(value) {
  const b = Buffer.from(value, "base64"), d = crypto.createDecipheriv("aes-256-gcm", encKey, b.subarray(0, 12));
  d.setAuthTag(b.subarray(12, 28));
  return d.update(b.subarray(28), void 0, "utf8") + d.final("utf8");
}
var blindIndex = (kind, v) => crypto.createHmac("sha256", idxKey).update(kind + ":" + v).digest("hex");
var sha256 = (v) => crypto.createHash("sha256").update(v).digest("hex");
var token = (n = 32) => crypto.randomBytes(n).toString("base64url");
var uuid = () => crypto.randomUUID();
function safeEqual(a, b) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  return salt.toString("hex") + ":" + crypto.scryptSync(pw, salt, 64, { N: 16384, r: 8, p: 5, maxmem: 64 * 1024 * 1024 }).toString("hex");
}
function checkPassword(pw, stored) {
  const [salt, hash] = stored.split(":");
  return safeEqual(crypto.scryptSync(pw, Buffer.from(salt, "hex"), 64, { N: 16384, r: 8, p: 5, maxmem: 64 * 1024 * 1024 }).toString("hex"), hash);
}
var file = path.join(config.dataDir, "educrm.db");
var freshDatabase = !fs.existsSync(file);
var db = new DatabaseSync(file);
db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 4000;");
if (freshDatabase) db.exec(init_default);
var cache = /* @__PURE__ */ new Map();
var stmt = (sql) => {
  let s = cache.get(sql);
  if (!s) cache.set(sql, s = db.prepare(sql));
  return s;
};
var all = (sql, ...p) => stmt(sql).all(...p);
var get = (sql, ...p) => stmt(sql).get(...p);
var run = (sql, ...p) => stmt(sql).run(...p);
var depth = 0;
function tx(fn) {
  if (depth) return fn();
  db.exec("BEGIN IMMEDIATE");
  depth++;
  try {
    const r = fn();
    db.exec("COMMIT");
    return r;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  } finally {
    depth--;
  }
}
var now = () => (/* @__PURE__ */ new Date()).toISOString();
function nextNumber(name) {
  return get("INSERT INTO counters(name,n) VALUES(?,1) ON CONFLICT(name) DO UPDATE SET n=n+1 RETURNING n", name).n;
}
var defaults = { hours: { days: [1, 2, 3, 4, 5, 6], start: "09:30", end: "18:30", holidays: [] }, firstResponseMinutes: 60, stalledDays: 7, privacyDays: 30, officeCidrs: config.officeCidrs };
function settings() {
  const r = get("SELECT value FROM settings WHERE key='app'");
  return r ? { ...defaults, ...JSON.parse(r.value) } : defaults;
}
var saveSettings = (s) => run("INSERT INTO settings(key,value) VALUES('app',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", JSON.stringify(s));
var SYSTEM = { user: { id: "", name: "System", email: "", role: "system", team_id: null, available: 0, capacity: 1, totp_enabled: 0 }, ip: "", deviceId: null, requestId: "" };
var chain = (r) => crypto.createHmac("sha256", auditKey).update(JSON.stringify([r.prev_hash, r.at, r.actor_id, r.actor, r.role, r.action, r.target_type, r.target, r.result, r.reason, r.ip, r.device_id])).digest("hex");
function audit(ctx, a) {
  tx(() => {
    const prev = get("SELECT hash FROM audit_events ORDER BY seq DESC LIMIT 1")?.hash ?? "genesis";
    const r = { at: a.at ?? now(), actor_id: ctx.user.id || null, actor: ctx.user.name, role: ctx.user.role, action: a.action, target_type: a.targetType, target: a.target, result: a.result ?? "allowed", reason: a.reason ?? null, ip: ctx.ip || null, device_id: ctx.deviceId, prev_hash: prev };
    run(
      "INSERT INTO audit_events(at,actor_id,actor,role,action,target_type,target,result,reason,ip,device_id,prev_hash,hash) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)",
      r.at,
      r.actor_id,
      r.actor,
      r.role,
      r.action,
      r.target_type,
      r.target,
      r.result,
      r.reason,
      r.ip,
      r.device_id,
      r.prev_hash,
      chain(r)
    );
  });
}
function verifyAudit() {
  let prev = "genesis", n = 0, last = 0;
  for (const r of all("SELECT * FROM audit_events ORDER BY seq")) {
    if (r.prev_hash !== prev || chain(r) !== r.hash || last && r.seq !== last + 1) return { ok: false, checked: n, brokenAt: r.seq, head: prev };
    prev = r.hash;
    last = r.seq;
    n++;
  }
  const issued = get("SELECT seq FROM sqlite_sequence WHERE name='audit_events'")?.seq ?? 0;
  return { ok: issued === last, checked: n, brokenAt: issued === last ? null : last + 1, head: prev };
}
var buckets = /* @__PURE__ */ new Map();
function limited(key, max, windowMs) {
  const t = Date.now(), b = (buckets.get(key) ?? []).filter((x) => x > t - windowMs);
  if (b.length >= max) {
    buckets.set(key, b);
    return true;
  }
  b.push(t);
  buckets.set(key, b);
  return false;
}
setInterval(() => {
  const t = Date.now() - 36e5;
  for (const [k, v] of buckets) if ((v.at(-1) ?? 0) < t) buckets.delete(k);
}, 6e5).unref();

// server/src/auth.ts
import * as crypto2 from "node:crypto";

// server/src/policy.ts
import { BlockList, isIP } from "node:net";
var permissions = {
  "students.read": ["counsellor", "team_lead"],
  "students.write": ["counsellor", "team_lead"],
  "contact.reveal": ["counsellor", "team_lead"],
  "leads.assign": ["team_lead"],
  "duplicates.review": ["team_lead"],
  "analytics.read": ["team_lead", "manager"],
  "settings.write": ["manager"],
  "privacy.manage": ["privacy_officer"],
  "audit.read": ["it_admin", "privacy_officer"],
  "security.read": ["it_admin", "privacy_officer"],
  "security.manage": ["it_admin"],
  "gateway.simulate": ["counsellor", "team_lead", "it_admin"]
};
var can = (u, p) => permissions[p].includes(u.role);
var permissionsFor = (u) => Object.keys(permissions).filter((p) => can(u, p));
function require_(ctx, p) {
  if (can(ctx.user, p)) return;
  audit(ctx, { action: "Access denied", targetType: "permission", target: p, result: "denied", reason: `Role ${ctx.user.role} does not have ${p}` });
  throw forbidden();
}
function scope(u) {
  const base = "s.merged_into IS NULL";
  if (u.role === "counsellor") return { sql: `${base} AND s.owner_id = ?`, params: [u.id] };
  if (u.role === "team_lead") return { sql: `${base} AND (s.owner_id IS NULL OR s.owner_id IN (SELECT id FROM users WHERE team_id = ?))`, params: [u.team_id] };
  return { sql: "0", params: [] };
}
function studentInScope(ctx, ref) {
  const sc = scope(ctx.user);
  const s = get(`SELECT s.* FROM students s WHERE s.ref = ? AND ${sc.sql}`, ref, ...sc.params);
  if (s) return s;
  audit(ctx, { action: "Access denied", targetType: "student", target: ref.slice(0, 20), result: "denied", reason: "Record outside assigned scope" });
  throw notFound();
}
var normaliseIp = (ip) => ip.startsWith("::ffff:") ? ip.slice(7) : ip;
function parseCidrs(list) {
  const b = new BlockList();
  for (const c of list) {
    const [addr, bits] = c.split("/"), v = isIP(addr ?? "");
    const n = bits === void 0 ? v === 4 ? 32 : 128 : Number(bits);
    if (!v || !Number.isInteger(n) || n < 0 || n > (v === 4 ? 32 : 128)) throw new Error(`"${c}" is not a valid network range.`);
    b.addSubnet(addr, n, v === 4 ? "ipv4" : "ipv6");
  }
  return b;
}
function onOfficeNetwork(ip, list = settings().officeCidrs) {
  const v = isIP(ip);
  if (!v) return false;
  return parseCidrs(list).check(ip, v === 4 ? "ipv4" : "ipv6");
}
var networkIsOpen = (list = settings().officeCidrs) => list.some((c) => c.endsWith("/0"));

// server/src/auth.ts
var inFuture = (min) => new Date(Date.now() + min * 6e4).toISOString();
var publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, team_id: u.team_id, available: u.available, capacity: u.capacity, totp_enabled: u.totp_enabled });
function requireOffice(ip) {
  if (onOfficeNetwork(ip)) return;
  audit({ ...SYSTEM, ip }, { action: "Blocked by office network rule", targetType: "network", target: ip, result: "denied", reason: "Address is outside the approved office ranges" });
  throw new HttpError(403, "outside_office", "Student data can only be opened from the office network.");
}
function createEnrolCode(ctx, label) {
  const code = Array.from(crypto2.randomBytes(10), (b) => "ABCDEFGHJKMNPQRSTVWXYZ23456789"[b % 30]).join("").replace(/(.{5})/, "$1-");
  const expiresAt = inFuture(30);
  run("INSERT INTO enrol_codes(id,code_hash,label,created_by,created_at,expires_at) VALUES(?,?,?,?,?,?)", uuid(), sha256(code), label, ctx.user.id || null, now(), expiresAt);
  audit(ctx, { action: "Device registration code created", targetType: "device", target: label });
  return { code, expiresAt };
}
function enrolDevice(ip, code, name, jwk) {
  if (limited("enrol:" + ip, 20, 6e5)) throw new HttpError(429, "slow_down", "Too many attempts. Wait ten minutes and try again.");
  const key = { kty: "EC", crv: "P-256", x: String(jwk.x ?? ""), y: String(jwk.y ?? "") };
  if (jwk.kty !== "EC" || jwk.crv !== "P-256") throw bad("The device key is not valid.");
  try {
    crypto2.createPublicKey({ key, format: "jwk" });
  } catch {
    throw bad("The device key is not valid.");
  }
  return tx(() => {
    const c = get("UPDATE enrol_codes SET used_at=? WHERE code_hash=? AND used_at IS NULL AND expires_at > ? RETURNING *", now(), sha256(code.trim().toUpperCase()), now());
    if (!c) throw new HttpError(403, "bad_code", "That registration code is wrong, already used, or expired. Ask your IT administrator for a new one.");
    const id = uuid();
    run("INSERT INTO devices(id,name,public_jwk,status,enrolled_at,code_id) VALUES(?,?,?,'active',?,?)", id, name, JSON.stringify(key), now(), c.id);
    audit({ ...SYSTEM, ip, deviceId: id }, { action: "Device registered", targetType: "device", target: name });
    return { deviceId: id };
  });
}
function challenge(deviceId) {
  const d = get("SELECT * FROM devices WHERE id=? AND status='active'", deviceId);
  if (!d) throw new HttpError(403, "device_not_registered", "This device is not registered, or its registration was withdrawn.");
  run("DELETE FROM auth_challenges WHERE expires_at < ?", now());
  const nonce = token();
  run("INSERT INTO auth_challenges(nonce,device_id,expires_at) VALUES(?,?,?)", nonce, deviceId, inFuture(2));
  return { nonce };
}
function checkDevice(deviceId, nonce, signature) {
  const c = get("DELETE FROM auth_challenges WHERE nonce=? AND device_id=? AND expires_at > ? RETURNING nonce", nonce, deviceId, now());
  const d = get("SELECT * FROM devices WHERE id=? AND status='active'", deviceId);
  if (!c || !d) return false;
  try {
    const key = crypto2.createPublicKey({ key: JSON.parse(d.public_jwk), format: "jwk" });
    return crypto2.verify("sha256", Buffer.from(nonce), { key, dsaEncoding: "ieee-p1363" }, Buffer.from(signature, "base64url"));
  } catch {
    return false;
  }
}
var B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
var b32encode = (b) => {
  let bits = "", o = "";
  for (const x of b) bits += x.toString(2).padStart(8, "0");
  for (let i = 0; i + 5 <= bits.length; i += 5) o += B32[parseInt(bits.slice(i, i + 5), 2)];
  return o;
};
var b32decode = (s) => {
  let bits = "";
  for (const c of s) bits += B32.indexOf(c).toString(2).padStart(5, "0");
  return Buffer.from(bits.match(/.{8}/g).map((x) => parseInt(x, 2)));
};
function totpAt(secret2, step) {
  const c = Buffer.alloc(8);
  c.writeBigUInt64BE(BigInt(step));
  const h = crypto2.createHmac("sha1", b32decode(secret2)).update(c).digest(), o = h[19] & 15;
  return String((h.readUInt32BE(o) & 2147483647) % 1e6).padStart(6, "0");
}
function matchTotp(secret2, code, lastStep) {
  const s = Math.floor(Date.now() / 3e4);
  for (const k of [s, s - 1, s + 1]) if (k > lastStep && totpAt(secret2, k) === code) return k;
  return null;
}
function totpStart(ctx) {
  const secret2 = b32encode(crypto2.randomBytes(20));
  run("UPDATE users SET totp_enc=?, totp_enabled=0, totp_last_step=0 WHERE id=?", encrypt(secret2), ctx.user.id);
  return { secret: secret2, uri: `otpauth://totp/EduCRM:${encodeURIComponent(ctx.user.email)}?secret=${secret2}&issuer=EduCRM` };
}
function totpConfirm(ctx, code) {
  const u = get("SELECT * FROM users WHERE id=?", ctx.user.id);
  const step = u.totp_enc ? matchTotp(decrypt(u.totp_enc), code, u.totp_last_step) : null;
  if (step === null) throw bad("That code does not match. Check the time on your phone and try the next code.", { code: "Code does not match" });
  run("UPDATE users SET totp_enabled=1, totp_last_step=? WHERE id=?", step, u.id);
  audit(ctx, { action: "Two-step sign-in turned on", targetType: "user", target: u.email });
  return { enabled: true };
}
var dummyHash = hashPassword(token());
function login(ip, i) {
  const base = { ...SYSTEM, ip, deviceId: null };
  if (limited("login:" + ip, 30, 6e4)) throw new HttpError(429, "slow_down", "Too many sign-in attempts. Wait a minute and try again.");
  const deviceOk = checkDevice(i.deviceId, i.nonce, i.signature);
  const u = get("SELECT * FROM users WHERE email=?", i.email.trim().toLowerCase());
  const fail = (reason2, err) => {
    audit({ ...base, user: u ? publicUser(u) : { ...SYSTEM.user, name: "Unknown user" } }, { action: "Sign-in failed", targetType: "user", target: u?.email ?? "unknown", result: "denied", reason: reason2 });
    return err;
  };
  const wrong = () => new HttpError(401, "bad_credentials", "The email or password is not correct.");
  if (!deviceOk) throw fail("Device key check failed", new HttpError(403, "device_not_registered", "This device is not registered, or its registration was withdrawn."));
  if (u?.locked_until && u.locked_until > now()) throw fail("Account locked", new HttpError(423, "locked", "This account is locked after repeated failed sign-ins. Try again in 15 minutes or contact IT."));
  const pwOk = checkPassword(i.password, u?.password_hash ?? dummyHash);
  if (!u || !u.active || !pwOk) {
    if (u) {
      const n = u.failed_count + 1;
      run("UPDATE users SET failed_count=?, locked_until=? WHERE id=?", n >= 5 ? 0 : n, n >= 5 ? inFuture(15) : null, u.id);
      if (n >= 5) audit({ ...base, user: publicUser(u) }, { action: "Account locked", targetType: "user", target: u.email, result: "alert", reason: "Five failed sign-ins in a row" });
    }
    throw fail(u && !u.active ? "Account is deactivated" : "Wrong email or password", wrong());
  }
  if (u.totp_enabled) {
    if (!i.code) throw new HttpError(401, "code_required", "Enter the six-digit code from your authenticator app.");
    if (limited("totp:" + u.id, 6, 3e5)) throw fail("Too many codes", new HttpError(429, "slow_down", "Too many codes tried. Wait five minutes."));
    const step = matchTotp(decrypt(u.totp_enc), i.code, u.totp_last_step);
    if (step === null) throw fail("Wrong two-step code", new HttpError(401, "bad_code", "That code is not correct."));
    run("UPDATE users SET totp_last_step=? WHERE id=?", step, u.id);
  }
  const sid = token(), csrf = token(24);
  run("UPDATE users SET failed_count=0, locked_until=NULL WHERE id=?", u.id);
  run("UPDATE devices SET last_seen_at=? WHERE id=?", now(), i.deviceId);
  run("INSERT INTO sessions(id_hash,user_id,device_id,csrf,ip,created_at,last_seen_at,expires_at) VALUES(?,?,?,?,?,?,?,?)", sha256(sid), u.id, i.deviceId, csrf, ip, now(), now(), inFuture(config.sessionHours * 60));
  audit({ ...base, user: publicUser(u), deviceId: i.deviceId }, { action: "Signed in", targetType: "user", target: u.email });
  return { sid, csrf, user: publicUser(u) };
}
function authenticate(sid, ip, requestId) {
  const gone = new HttpError(401, "signed_out", "Your session has ended. Sign in again.");
  if (!sid) throw gone;
  const s = get(`SELECT se.*, d.status AS device_status, u.active FROM sessions se JOIN devices d ON d.id=se.device_id JOIN users u ON u.id=se.user_id WHERE se.id_hash=?`, sha256(sid));
  const idle = new Date(Date.now() - config.idleMinutes * 6e4).toISOString();
  if (!s || s.revoked_at || s.expires_at < now() || s.last_seen_at < idle || !s.active || s.device_status !== "active") throw gone;
  requireOffice(ip);
  run("UPDATE sessions SET last_seen_at=? WHERE id_hash=?", now(), s.id_hash);
  return { ctx: { user: publicUser(get("SELECT * FROM users WHERE id=?", s.user_id)), ip, deviceId: s.device_id, requestId }, csrf: s.csrf };
}
function logout(ctx, sid) {
  run("UPDATE sessions SET revoked_at=? WHERE id_hash=?", now(), sha256(sid));
  audit(ctx, { action: "Signed out", targetType: "user", target: ctx.user.email });
}
function changePassword(ctx, current, next, sid) {
  const u = get("SELECT * FROM users WHERE id=?", ctx.user.id);
  if (config.demo) throw forbidden("Demo passwords are shared by everyone using this copy, so they cannot be changed.");
  if (!checkPassword(current, u.password_hash)) throw bad("Your current password is not correct.", { current: "Not correct" });
  run("UPDATE users SET password_hash=? WHERE id=?", hashPassword(next), u.id);
  run("UPDATE sessions SET revoked_at=? WHERE user_id=? AND id_hash<>? AND revoked_at IS NULL", now(), u.id, sha256(sid));
  audit(ctx, { action: "Password changed", targetType: "user", target: u.email });
  return { ok: true };
}
function listAccess() {
  return {
    users: all(`SELECT u.id,u.name,u.email,u.role,u.active,u.available,u.totp_enabled,u.locked_until,t.name AS team,
      (SELECT COUNT(*) FROM sessions s WHERE s.user_id=u.id AND s.revoked_at IS NULL AND s.expires_at > ? AND s.last_seen_at > ?) AS sessions,
      (SELECT MAX(created_at) FROM sessions s WHERE s.user_id=u.id) AS last_sign_in FROM users u LEFT JOIN teams t ON t.id=u.team_id ORDER BY u.role,u.name`, now(), new Date(Date.now() - config.idleMinutes * 6e4).toISOString()),
    devices: all("SELECT id,name,status,enrolled_at,last_seen_at FROM devices ORDER BY enrolled_at DESC LIMIT 50"),
    teams: all("SELECT id,name FROM teams ORDER BY name")
  };
}
function createUser(ctx, i) {
  const email2 = i.email.toLowerCase();
  if (get("SELECT 1 FROM users WHERE email=?", email2)) throw bad("An account with this email already exists.", { email: "Already in use" });
  if ((i.role === "counsellor" || i.role === "team_lead") && !get("SELECT 1 FROM teams WHERE id=?", i.teamId)) throw bad("Choose a team for this role.", { teamId: "Required for this role" });
  const password = token(12);
  run("INSERT INTO users(id,email,name,role,team_id,password_hash,created_at) VALUES(?,?,?,?,?,?,?)", uuid(), email2, i.name, i.role, i.teamId, hashPassword(password), now());
  audit(ctx, { action: "User account created", targetType: "user", target: email2, reason: `Role ${i.role}` });
  return { temporaryPassword: password };
}
function updateUser(ctx, id, i) {
  const u = get("SELECT * FROM users WHERE id=?", id);
  if (!u) throw bad("That user no longer exists.");
  if (id === ctx.user.id && (i.role || i.active === false)) throw forbidden("You cannot change your own role or deactivate yourself. Ask another administrator.");
  tx(() => {
    if (i.role && i.role !== u.role) {
      if (get("SELECT 1 FROM students WHERE owner_id=? AND stage NOT IN ('enrolled','closed') LIMIT 1", id)) throw conflict("This person still owns active students. Reassign them first.");
      if (["counsellor", "team_lead"].includes(i.role) && !u.team_id) throw bad("This person has no team, so they cannot take that role.");
      run("UPDATE users SET role=? WHERE id=?", i.role, id);
      audit(ctx, { action: "User permissions changed", targetType: "user", target: u.email, reason: `${u.role} to ${i.role}. ${i.reason}` });
    }
    if (i.active !== void 0 && Number(i.active) !== u.active) {
      run("UPDATE users SET active=? WHERE id=?", Number(i.active), id);
      audit(ctx, { action: i.active ? "User account reactivated" : "User account deactivated", targetType: "user", target: u.email, reason: i.reason });
    }
    if (i.unlock) {
      run("UPDATE users SET locked_until=NULL, failed_count=0 WHERE id=?", id);
      audit(ctx, { action: "User account unlocked", targetType: "user", target: u.email, reason: i.reason });
    }
    if (i.signOut || i.active === false || i.role && i.role !== u.role) {
      run("UPDATE sessions SET revoked_at=? WHERE user_id=? AND revoked_at IS NULL", now(), id);
      if (i.signOut) audit(ctx, { action: "User signed out by administrator", targetType: "user", target: u.email, reason: i.reason });
    }
  });
  return { ok: true };
}
function revokeDevice(ctx, id, reason2) {
  const d = get("UPDATE devices SET status='revoked' WHERE id=? AND status='active' RETURNING *", id);
  if (!d) throw bad("That device is already revoked.");
  run("UPDATE sessions SET revoked_at=? WHERE device_id=? AND revoked_at IS NULL", now(), id);
  audit(ctx, { action: "Device registration withdrawn", targetType: "device", target: d.name, reason: reason2 });
  return { ok: true };
}

// server/src/sla.ts
var IST = 330 * 6e4;
var DAY = 864e5;
var mins = (t) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};
var dayStart = (ms) => Math.floor((ms + IST) / DAY) * DAY - IST;
var istDate = (ms) => new Date(ms + IST).toISOString().slice(0, 10);
function openWindow(day, h) {
  const local = new Date(day + IST);
  if (!h.days.includes(local.getUTCDay()) || h.holidays.includes(local.toISOString().slice(0, 10))) return null;
  return [day + mins(h.start) * 6e4, day + mins(h.end) * 6e4];
}
function workingMinutes(from, to, h) {
  let total = 0;
  for (let d = dayStart(from); d < to; d += DAY) {
    const w = openWindow(d, h);
    if (w) total += Math.max(0, Math.min(to, w[1]) - Math.max(from, w[0]));
  }
  return Math.round(total / 6e4);
}
function addWorkingMinutes(from, minutes, h) {
  let left = minutes * 6e4;
  for (let d = dayStart(from), i = 0; i < 400; d += DAY, i++) {
    const w = openWindow(d, h);
    if (!w) continue;
    const s = Math.max(from, w[0]);
    if (s >= w[1]) continue;
    if (w[1] - s >= left) return s + left;
    left -= w[1] - s;
  }
  return from + 400 * DAY;
}
var startOfDay = dayStart;

// server/src/pipeline.ts
var STAGES = [
  { id: "new", name: "New enquiry" },
  { id: "contacted", name: "Contacted" },
  { id: "counselling_scheduled", name: "Counselling scheduled" },
  { id: "counselling_completed", name: "Counselling completed" },
  { id: "application_started", name: "Application started" },
  { id: "application_submitted", name: "Application submitted" },
  { id: "under_review", name: "Under review" },
  { id: "admitted", name: "Admitted" },
  { id: "enrolled", name: "Enrolled" },
  { id: "closed", name: "Closed or withdrawn" }
];
var close = { to: "closed", needsReason: true };
var TRANSITIONS = {
  new: [{ to: "contacted" }, close],
  contacted: [{ to: "counselling_scheduled", schedule: true }, { to: "application_started" }, close],
  counselling_scheduled: [{ to: "counselling_completed" }, { to: "contacted", needsReason: true }, close],
  counselling_completed: [{ to: "application_started" }, { to: "counselling_scheduled", schedule: true, needsReason: true }, close],
  application_started: [{ to: "application_submitted" }, { to: "counselling_completed", needsReason: true }, close],
  application_submitted: [{ to: "under_review" }, { to: "application_started", needsReason: true }, close],
  under_review: [{ to: "admitted", needsReason: true, leadOnly: true }, { to: "application_started", needsReason: true }, close],
  admitted: [{ to: "enrolled" }, close],
  enrolled: [close],
  closed: [{ to: "contacted", needsReason: true, leadOnly: true }]
};
var APPLICATION_ITEMS = [
  { id: "form", name: "Application form" },
  { id: "id_proof", name: "Identity proof" },
  { id: "marksheets", name: "Mark sheets" },
  { id: "test_score", name: "Entrance score or waiver" },
  { id: "statement", name: "Personal statement" },
  { id: "fee", name: "Application fee receipt" }
];
var stageName = (id) => STAGES.find((s) => s.id === id)?.name ?? id;
function moveStage(ctx, ref, i) {
  const s = studentInScope(ctx, ref);
  if (s.version !== i.version) throw conflict();
  const move = TRANSITIONS[s.stage]?.find((t) => t.to === i.to);
  if (!move) throw bad(`A case cannot move from "${stageName(s.stage)}" to "${stageName(i.to)}".`);
  if (move.leadOnly && ctx.user.role !== "team_lead") {
    audit(ctx, { action: "Access denied", targetType: "student", target: s.ref, result: "denied", reason: `Only a team lead can move a case to ${stageName(i.to)}` });
    throw forbidden(`Only a team lead can move a case to "${stageName(i.to)}".`);
  }
  if (move.needsReason && !i.reason) throw bad("Give a reason for this change.", { reason: "Required for this move" });
  if (move.schedule && (!i.scheduledAt || i.scheduledAt <= now())) throw bad("Choose a future date and time for the session.", { scheduledAt: "Choose a future time" });
  if (i.to === "application_submitted") {
    const open = new Set(all("SELECT item FROM application_items WHERE student_id=? AND done=0", s.id).map((x) => x.item)), missing = APPLICATION_ITEMS.filter((a) => open.has(a.id)).map((a) => a.name);
    if (missing.length) throw bad(`Still missing: ${missing.join(", ")}.`);
  }
  tx(() => {
    const t = now();
    run("UPDATE students SET stage=?, stage_since=?, version=version+1, updated_at=? WHERE id=?", i.to, t, t, s.id);
    run("INSERT INTO stage_history(id,student_id,from_stage,to_stage,reason,by_user,at) VALUES(?,?,?,?,?,?,?)", uuid(), s.id, s.stage, i.to, i.reason ?? null, ctx.user.id, t);
    if (move.schedule) run("INSERT INTO followups(id,student_id,owner_id,type,priority,due_at,note,created_by,created_at) VALUES(?,?,?,'Counselling session','high',?,'Scheduled from the pipeline',?,?)", uuid(), s.id, s.owner_id ?? ctx.user.id, i.scheduledAt, ctx.user.id, t);
    if (i.to === "closed") run("UPDATE followups SET status='cancelled', outcome='Case closed', completed_at=? WHERE student_id=? AND status='open'", t, s.id);
    audit(ctx, { action: "Admission stage changed", targetType: "student", target: s.ref, reason: `${stageName(s.stage)} to ${stageName(i.to)}${i.reason ? ". " + i.reason : ""}` });
  });
  return { version: s.version + 1 };
}
function board(ctx, q) {
  const sc = scope(ctx.user), w = [sc.sql, "s.erased_at IS NULL"], p = [...sc.params];
  if (q.programme) {
    w.push("p.code=?");
    p.push(q.programme);
  }
  if (q.owner) {
    w.push("s.owner_id=?");
    p.push(q.owner);
  }
  const stalled = new Date(Date.now() - settings().stalledDays * 864e5).toISOString();
  const base = `FROM students s LEFT JOIN programmes p ON p.id=s.programme_id LEFT JOIN users u ON u.id=s.owner_id WHERE ${w.join(" AND ")}`;
  return STAGES.map((st) => ({
    ...st,
    total: get(`SELECT COUNT(*) n ${base} AND s.stage=?`, ...p, st.id).n,
    cards: all(`SELECT s.ref,s.name,s.stage,s.stage_since,s.priority,s.version,s.last_interaction_at,p.code AS programme,u.name AS owner,
      (SELECT MIN(due_at) FROM followups f WHERE f.student_id=s.id AND f.status='open') AS next_due,
      (s.stage NOT IN ('enrolled','closed') AND s.stage_since < ? AND s.last_interaction_at < ?) AS stalled ${base} AND s.stage=? ORDER BY stalled DESC, s.priority='high' DESC, s.stage_since LIMIT 25`, stalled, stalled, ...p, st.id).map((c) => ({ ...c, moves: (TRANSITIONS[st.id] ?? []).filter((t) => !t.leadOnly || ctx.user.role === "team_lead").map((t) => ({ to: t.to, needsReason: !!t.needsReason, schedule: !!t.schedule })) }))
  }));
}
function setApplicationItem(ctx, ref, item, done) {
  const s = studentInScope(ctx, ref);
  if (!["application_started"].includes(s.stage)) throw bad("The checklist can be changed while the application is being prepared.");
  tx(() => {
    run("UPDATE application_items SET done=?, updated_at=?, updated_by=? WHERE student_id=? AND item=?", Number(done), now(), ctx.user.id, s.id, item);
    audit(ctx, { action: "Application checklist updated", targetType: "student", target: s.ref, reason: `${APPLICATION_ITEMS.find((a) => a.id === item).name}: ${done ? "received" : "not received"}` });
  });
  return { ok: true };
}
var FOLLOWUP_TYPES = ["Call back", "Send information", "Counselling session", "Document reminder", "Fee reminder", "Application review"];
var OUTCOMES = ["Reached the student", "No answer", "Asked to call later", "Information sent", "Session held", "No longer interested"];
function bucketOf(f, t = Date.now(), hours = settings().hours) {
  if (f.status !== "open") return f.status;
  const due = Date.parse(f.due_at), full = workingMinutes(startOfDay(due), startOfDay(due) + 864e5, { ...hours, days: [0, 1, 2, 3, 4, 5, 6], holidays: [] });
  if (due < t) return workingMinutes(due, t, hours) > full ? "missed" : "overdue";
  return due < startOfDay(t) + 864e5 ? "today" : "upcoming";
}
function listFollowups(ctx, q) {
  const sc = scope(ctx.user);
  const rows = all(`SELECT f.id,f.type,f.priority,f.due_at,f.note,f.status,f.outcome,f.completed_at,f.owner_id,u.name AS owner,s.ref,s.name,s.stage FROM followups f JOIN students s ON s.id=f.student_id LEFT JOIN users u ON u.id=f.owner_id
    WHERE ${sc.sql} AND f.status<>'cancelled' ${q.owner ? "AND f.owner_id=?" : ""} ORDER BY f.due_at`, ...sc.params, ...q.owner ? [q.owner] : []);
  const t = Date.now(), h = settings().hours, counts = { today: 0, overdue: 0, missed: 0, upcoming: 0, completed: 0 };
  const tagged = rows.map((r) => {
    const b = bucketOf(r, t, h);
    counts[b] = (counts[b] ?? 0) + 1;
    return { ...r, bucket: b };
  });
  const items = tagged.filter((r) => r.bucket === (q.bucket || "today"));
  if (q.bucket === "completed") items.reverse();
  const size = 25, page = Math.max(1, Number(q.page) || 1);
  return { counts, items: items.slice((page - 1) * size, page * size), total: items.length, page, pages: Math.max(1, Math.ceil(items.length / size)) };
}
function createFollowup(ctx, i) {
  const s = studentInScope(ctx, i.ref);
  if (["enrolled", "closed"].includes(s.stage)) throw bad("This case is finished. Reopen it before planning a follow-up.");
  if (i.dueAt <= now()) throw bad("Choose a time in the future.", { dueAt: "Must be in the future" });
  tx(() => {
    run("INSERT INTO followups(id,student_id,owner_id,type,priority,due_at,note,created_by,created_at) VALUES(?,?,?,?,?,?,?,?,?)", uuid(), s.id, s.owner_id ?? ctx.user.id, i.type, i.priority, i.dueAt, i.note ?? null, ctx.user.id, now());
    audit(ctx, { action: "Follow-up scheduled", targetType: "student", target: s.ref, reason: i.type });
  });
  return { ok: true };
}
function changeFollowup(ctx, id, i) {
  const sc = scope(ctx.user);
  const f = get(`SELECT f.*, s.ref FROM followups f JOIN students s ON s.id=f.student_id WHERE f.id=? AND ${sc.sql}`, id, ...sc.params);
  if (!f) throw bad("That follow-up is not in your scope.");
  if (f.status !== "open") throw conflict("This follow-up is already closed.");
  tx(() => {
    if (i.action === "complete") {
      if (!i.outcome) throw bad("Choose an outcome.", { outcome: "Required" });
      run("UPDATE followups SET status='completed', outcome=?, note=COALESCE(?,note), completed_at=? WHERE id=?", i.outcome, i.note ?? null, now(), id);
      audit(ctx, { action: "Follow-up completed", targetType: "student", target: f.ref, reason: `${f.type}: ${i.outcome}` });
    } else {
      if (!i.dueAt || i.dueAt <= now()) throw bad("Choose a time in the future.", { dueAt: "Must be in the future" });
      run("UPDATE followups SET due_at=? WHERE id=?", i.dueAt, id);
      audit(ctx, { action: "Follow-up rescheduled", targetType: "student", target: f.ref, reason: f.type });
    }
  });
  return { ok: true };
}

// server/src/students.ts
var CHANNELS = ["phone", "whatsapp", "sms", "email", "website", "chat", "video", "walk_in"];
var SOURCES = [...CHANNELS, "referral"];
var LANGUAGES = ["English", "Hindi", "Kannada", "Marathi", "Tamil", "Bengali"];
var NOTICE_VERSION = "2026-12";
var normalisePhone = (p) => {
  const d = p.replace(/\D/g, "");
  return d.length === 12 && d.startsWith("91") ? d.slice(2) : d.length === 11 && d.startsWith("0") ? d.slice(1) : d;
};
var maskPhone = (p) => "\u2022\u2022\u2022\u2022\u2022\u2022 \u2022\u2022" + p.slice(-2);
var maskEmail = (e) => {
  const [a, d] = e.split("@");
  return a[0] + "\u2022\u2022\u2022\u2022\u2022@" + d;
};
var grams = (s) => {
  const t = " " + s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim().split(" ").sort().join(" ") + " ";
  return new Set(Array.from({ length: Math.max(0, t.length - 1) }, (_, i) => t.slice(i, i + 2)));
};
function similarity(a, b) {
  const x = grams(a), y = grams(b);
  let n = 0;
  for (const g of x) if (y.has(g)) n++;
  return 2 * n / (x.size + y.size || 1);
}
function findDuplicates(i, excludeId = "") {
  const found = /* @__PURE__ */ new Map();
  const add = (s, score, reason2) => {
    const f = found.get(s.id);
    if (f) {
      f.score = Math.min(99, Math.max(f.score, score) + 4);
      f.reasons.push(reason2);
    } else found.set(s.id, { student: s, score, reasons: [reason2] });
  };
  const live = "s.merged_into IS NULL AND s.erased_at IS NULL AND s.id <> ?";
  if (i.phone) for (const s of all(`SELECT s.* FROM students s JOIN student_identity d ON d.student_id=s.id WHERE d.phone_bidx=? AND ${live}`, blindIndex("phone", i.phone), excludeId)) add(s, 90, "Same phone number");
  if (i.email) for (const s of all(`SELECT s.* FROM students s JOIN student_identity d ON d.student_id=s.id WHERE d.email_bidx=? AND ${live}`, blindIndex("email", i.email), excludeId)) add(s, 90, "Same email address");
  for (const s of all(`SELECT s.* FROM students s WHERE ${live}`, excludeId)) {
    const sim = similarity(i.name, s.name);
    if (sim >= 0.82 && (found.has(s.id) || i.programmeId && s.programme_id === i.programmeId)) add(s, Math.round(sim * 70), sim > 0.99 ? "Same name" : "Very similar name");
  }
  return [...found.values()].sort((a, b) => b.score - a.score).slice(0, 5);
}
function createLead(ctx, i) {
  return tx(() => {
    const id = uuid(), at = i.at ?? now(), ref = `EDU-${26e3 + nextNumber("student")}`;
    run(
      `INSERT INTO students(id,ref,name,programme_id,campus_id,source,language,stage,stage_since,last_interaction_at,created_at,updated_at) VALUES(?,?,?,?,?,?,?,'new',?,?,?,?)`,
      id,
      ref,
      i.name,
      i.programmeId ?? null,
      i.campusId ?? null,
      i.source,
      i.language ?? "English",
      at,
      at,
      at,
      at
    );
    setIdentity(id, i.phone, i.email);
    run("INSERT INTO stage_history(id,student_id,to_stage,by_user,at) VALUES(?,?,'new',?,?)", uuid(), id, ctx.user.id || null, at);
    for (const item of APPLICATION_ITEMS) run("INSERT INTO application_items(student_id,item) VALUES(?,?)", id, item.id);
    addInteraction({ studentId: id, channel: i.channel ?? (i.source === "referral" ? "walk_in" : i.source), direction: "inbound", kind: i.kind ?? "Enquiry received", body: i.message || "New enquiry.", at, simulated: i.simulated, gatewayEventId: i.gatewayEventId });
    const src = i.noticeVia ?? (ctx.user.id ? "Recorded by staff at capture" : "Student contacted us first");
    for (const ch of ["phone", "whatsapp", "sms", "email", "chat", "video"]) {
      run("INSERT INTO preferences(student_id,channel,purpose,status,source,recorded_by,recorded_at) VALUES(?,?,'admission',?,?,?,?)", id, ch, i.admissionOk === false ? "opted_out" : "allowed", src, ctx.user.id || null, at);
      run("INSERT INTO preferences(student_id,channel,purpose,status,source,recorded_by,recorded_at) VALUES(?,?,'marketing',?,?,?,?)", id, ch, i.marketingOk ? "allowed" : "opted_out", src, ctx.user.id || null, at);
    }
    if (i.noticeVia) run("INSERT INTO notices(id,student_id,version,language,given_via,at) VALUES(?,?,?,?,?,?)", uuid(), id, NOTICE_VERSION, i.language ?? "English", i.noticeVia, at);
    for (const d of findDuplicates(i, id)) run("INSERT OR IGNORE INTO duplicates(id,student_id,candidate_id,score,reasons,created_at) VALUES(?,?,?,?,?,?)", uuid(), id, d.student.id, d.score, JSON.stringify(d.reasons), at);
    audit(ctx, { action: "Student record created", targetType: "student", target: ref, reason: `Source: ${i.source}`, at });
    return get("SELECT * FROM students WHERE id=?", id);
  });
}
function setIdentity(id, phone3, email2) {
  run(
    `INSERT INTO student_identity(student_id,phone_enc,email_enc,phone_bidx,email_bidx,phone_mask,email_mask) VALUES(?,?,?,?,?,?,?)
    ON CONFLICT(student_id) DO UPDATE SET phone_enc=excluded.phone_enc,email_enc=excluded.email_enc,phone_bidx=excluded.phone_bidx,email_bidx=excluded.email_bidx,phone_mask=excluded.phone_mask,email_mask=excluded.email_mask`,
    id,
    phone3 ? encrypt(phone3) : null,
    email2 ? encrypt(email2) : null,
    phone3 ? blindIndex("phone", phone3) : null,
    email2 ? blindIndex("email", email2) : null,
    phone3 ? maskPhone(phone3) : null,
    email2 ? maskEmail(email2) : null
  );
}
function addInteraction(i) {
  const id = uuid(), at = i.at ?? now();
  run(
    "INSERT INTO interactions(id,student_id,channel,direction,kind,body,author_id,occurred_at,read_at,delivery,simulated,gateway_event_id) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)",
    id,
    i.studentId,
    i.channel,
    i.direction,
    i.kind,
    i.body,
    i.authorId ?? null,
    at,
    i.direction === "outbound" || i.read ? at : null,
    i.delivery ?? null,
    Number(!!i.simulated),
    i.gatewayEventId ?? null
  );
  run("UPDATE students SET last_interaction_at=MAX(last_interaction_at,?) WHERE id=?", at, i.studentId);
  if (i.direction === "outbound" && i.authorId) {
    const s = get("SELECT * FROM students WHERE id=?", i.studentId);
    if (!s.first_response_at) run("UPDATE students SET first_response_at=? WHERE id=?", at, s.id);
    if (s.stage === "new") {
      run("UPDATE students SET stage='contacted', stage_since=?, version=version+1, updated_at=? WHERE id=?", at, at, s.id);
      run("INSERT INTO stage_history(id,student_id,from_stage,to_stage,reason,by_user,at) VALUES(?,?,'new','contacted','First reply sent',?,?)", uuid(), s.id, i.authorId, at);
    }
  }
  return id;
}
var LIST_COLS = `s.id,s.ref,s.name,s.stage,s.stage_since,s.priority,s.source,s.language,s.created_at,s.last_interaction_at,s.first_response_at,s.version,s.erased_at,p.code AS programme,c.name AS campus,u.name AS owner,u.id AS owner_id,d.phone_mask,
  (SELECT MIN(due_at) FROM followups f WHERE f.student_id=s.id AND f.status='open') AS next_due,
  (SELECT COUNT(*) FROM interactions i WHERE i.student_id=s.id AND i.direction='inbound' AND i.read_at IS NULL) AS unread`;
var LIST_FROM = `FROM students s LEFT JOIN programmes p ON p.id=s.programme_id LEFT JOIN campuses c ON c.id=s.campus_id LEFT JOIN users u ON u.id=s.owner_id LEFT JOIN student_identity d ON d.student_id=s.id`;
var SORT = { name: "s.name COLLATE NOCASE", created: "s.created_at", last: "s.last_interaction_at", stage: `CASE s.stage ${STAGES.map((x, i) => `WHEN '${x.id}' THEN ${i}`).join(" ")} END`, due: "COALESCE((SELECT MIN(due_at) FROM followups f WHERE f.student_id=s.id AND f.status='open'),'9999')" };
function listStudents(ctx, q) {
  const sc = scope(ctx.user), w = [sc.sql], p = [...sc.params];
  if (q.q) {
    w.push("(s.name LIKE ? ESCAPE '\\' OR s.ref LIKE ? ESCAPE '\\')");
    const v = `%${q.q.replace(/[\\%_]/g, "\\$&")}%`;
    p.push(v, v);
  }
  for (const [k, col] of [["programme", "p.code"], ["campus", "c.name"], ["stage", "s.stage"], ["source", "s.source"]]) if (q[k]) {
    w.push(`${col} = ?`);
    p.push(q[k]);
  }
  if (q.owner === "none") w.push("s.owner_id IS NULL");
  else if (q.owner) {
    w.push("s.owner_id = ?");
    p.push(q.owner);
  }
  if (q.followup === "overdue") {
    w.push("EXISTS (SELECT 1 FROM followups f WHERE f.student_id=s.id AND f.status='open' AND f.due_at < ?)");
    p.push(now());
  }
  if (q.followup === "none") w.push("s.stage NOT IN ('enrolled','closed') AND NOT EXISTS (SELECT 1 FROM followups f WHERE f.student_id=s.id AND f.status='open')");
  const size = Math.min(config.pageMax, Math.max(1, Number(q.size) || 15)), where = w.join(" AND ");
  const total = get(`SELECT COUNT(*) n ${LIST_FROM} WHERE ${where}`, ...p).n, pages = Math.max(1, Math.ceil(total / size)), page = Math.min(pages, Math.max(1, Number(q.page) || 1));
  const items = all(`SELECT ${LIST_COLS} ${LIST_FROM} WHERE ${where} ORDER BY ${SORT[q.sort ?? ""] ?? SORT.last} ${q.dir === "asc" ? "ASC" : "DESC"}, s.ref LIMIT ? OFFSET ?`, ...p, size, (page - 1) * size);
  return { items: items.map(({ id, ...r }) => r), total, page, pages, size };
}
function nextAction(s, x) {
  const st = settings();
  if (["enrolled", "closed"].includes(s.stage)) return { title: "No action needed", reason: `This case is ${s.stage}.`, tone: "done" };
  if (!s.first_response_at) {
    const used = workingMinutes(Date.parse(s.created_at), Date.now(), st.hours), left = st.firstResponseMinutes - used;
    return { title: "Make first contact", reason: left >= 0 ? `${left} working minutes left in the ${st.firstResponseMinutes}-minute target.` : `The ${st.firstResponseMinutes}-minute target passed ${-left} working minutes ago.`, tone: left < 15 ? "urgent" : "normal" };
  }
  if (x.unread.length) return { title: "Reply to the latest message", reason: `${x.unread.length} unread message${x.unread.length > 1 ? "s" : ""} waiting.`, tone: "urgent" };
  if (x.openFollowup && x.openFollowup.due_at < now()) return { title: `Complete the overdue ${String(x.openFollowup.type).toLowerCase()}`, reason: "A follow-up is past its due time.", tone: "urgent" };
  if (s.stage === "application_started" && x.missing) return { title: "Collect the missing application items", reason: `${x.missing} of ${APPLICATION_ITEMS.length} items are outstanding.`, tone: "normal" };
  if (!x.openFollowup) return { title: "Schedule the next follow-up", reason: "This active case has nothing planned.", tone: "normal" };
  return { title: "On track", reason: "A follow-up is already planned.", tone: "done" };
}
var lastView = /* @__PURE__ */ new Map();
function student360(ctx, ref) {
  const vk = ctx.user.id + "|" + ref, repeat = Date.now() - (lastView.get(vk) ?? 0) < 12e4;
  if (!repeat && limited("profile:" + ctx.user.id, config.profilesPerHour, 36e5)) {
    audit(ctx, { action: "Unusual volume of profile views", targetType: "student", target: ref, result: "alert", reason: `More than ${config.profilesPerHour} profiles in an hour` });
    throw new HttpError(429, "volume_limit", "You have opened an unusually high number of profiles. IT security has been notified; try again later.");
  }
  const s = studentInScope(ctx, ref);
  if (!repeat) {
    if (lastView.size > 5e3) lastView.clear();
    lastView.set(vk, Date.now());
    audit(ctx, { action: "Student profile viewed", targetType: "student", target: s.ref });
  }
  const row = get(`SELECT ${LIST_COLS}, d.email_mask, p.name AS programme_name, s.programme_id, s.campus_id, s.legal_hold ${LIST_FROM} WHERE s.id=?`, s.id);
  const timeline = all(`SELECT i.id,i.channel,i.direction,i.kind,i.body,i.occurred_at,i.read_at,i.delivery,i.simulated,u.name AS author FROM interactions i LEFT JOIN users u ON u.id=i.author_id WHERE i.student_id=? ORDER BY i.occurred_at DESC LIMIT 200`, s.id);
  const followups = all(`SELECT f.*,u.name AS owner FROM followups f LEFT JOIN users u ON u.id=f.owner_id WHERE f.student_id=? ORDER BY f.status='open' DESC, f.due_at DESC`, s.id);
  const application = all("SELECT item,done,updated_at FROM application_items WHERE student_id=?", s.id);
  const { id, ...pub } = row;
  return {
    student: pub,
    timeline,
    followups,
    application: APPLICATION_ITEMS.map((a) => ({ ...a, ...application.find((x) => x.item === a.id) ?? { done: 0 } })),
    next: nextAction(s, { unread: timeline.filter((t) => t.direction === "inbound" && !t.read_at), openFollowup: followups.filter((f) => f.status === "open").sort((a, b) => a.due_at < b.due_at ? -1 : 1)[0], missing: application.filter((a) => !a.done).length }),
    notes: all("SELECT n.id,n.body,n.at,u.name AS author FROM notes n JOIN users u ON u.id=n.author_id WHERE n.student_id=? ORDER BY n.at DESC", s.id),
    stages: all("SELECT h.from_stage,h.to_stage,h.reason,h.at,u.name AS by FROM stage_history h LEFT JOIN users u ON u.id=h.by_user WHERE h.student_id=? ORDER BY h.at DESC", s.id),
    assignments: all("SELECT a.mode,a.reason,a.at,t.name AS to_user,f.name AS from_user,b.name AS by FROM assignments a JOIN users t ON t.id=a.to_user LEFT JOIN users f ON f.id=a.from_user LEFT JOIN users b ON b.id=a.by_user WHERE a.student_id=? ORDER BY a.at DESC", s.id),
    preferences: currentPreferences(s.id),
    notice: get("SELECT version,language,given_via,at FROM notices WHERE student_id=? ORDER BY at DESC LIMIT 1", s.id) ?? null,
    audit: all("SELECT at,actor,action,result,reason FROM audit_events WHERE target=? ORDER BY seq DESC LIMIT 30", s.ref),
    transitions: allowedMoves(ctx, s),
    reassignRequest: get("SELECT id,reason,at FROM reassign_requests WHERE student_id=? AND status='open'", s.id) ?? null
  };
}
var allowedMoves = (ctx, s) => (TRANSITIONS[s.stage] ?? []).filter((t) => !t.leadOnly || ctx.user.role === "team_lead").map(({ to, needsReason, schedule }) => ({ to, needsReason: !!needsReason, schedule: !!schedule }));
var currentPreferences = (id) => all(`SELECT channel,purpose,status,source,recorded_at FROM preferences WHERE id IN (SELECT MAX(id) FROM preferences WHERE student_id=? GROUP BY channel,purpose) ORDER BY channel,purpose`, id);
function updateStudent(ctx, ref, i) {
  const s = studentInScope(ctx, ref);
  if (s.version !== i.version) throw conflict();
  const map = { name: "name", programmeId: "programme_id", campusId: "campus_id", language: "language", priority: "priority" };
  const changed = Object.entries(map).filter(([k, col]) => i[k] !== void 0 && i[k] !== s[col]);
  if (!changed.length) return { version: s.version };
  tx(() => {
    run(`UPDATE students SET ${changed.map(([, col]) => col + "=?").join(",")}, version=version+1, updated_at=? WHERE id=?`, ...changed.map(([k]) => i[k]), now(), s.id);
    audit(ctx, { action: "Student record updated", targetType: "student", target: s.ref, reason: "Fields: " + changed.map(([, c]) => c.replace("_id", "")).join(", ") });
  });
  return { version: s.version + 1 };
}
function revealContact(ctx, ref, field, purpose) {
  const s = studentInScope(ctx, ref);
  if (limited("reveal:" + ctx.user.id, config.revealPerHour, 36e5)) {
    audit(ctx, { action: "Contact reveal limit reached", targetType: "student", target: s.ref, result: "alert", reason: `More than ${config.revealPerHour} reveals in an hour` });
    throw new HttpError(429, "reveal_limit", `You can reveal ${config.revealPerHour} contacts an hour. IT security has been notified.`);
  }
  const d = get("SELECT * FROM student_identity WHERE student_id=?", s.id);
  if (!d?.[field + "_enc"]) throw bad(`No ${field} is on record for this student.`);
  audit(ctx, { action: "Contact details revealed", targetType: "student", target: s.ref, reason: `${field}: ${purpose}` });
  return { value: decrypt(d[field + "_enc"]), hideAfterSeconds: 30 };
}
function listDuplicates(ctx) {
  const mine = scope(ctx.user);
  const pick2 = "json_object('ref',X.ref,'name',X.name,'stage',X.stage,'programme',(SELECT code FROM programmes WHERE id=X.programme_id),'owner',(SELECT name FROM users WHERE id=X.owner_id),'created_at',X.created_at,'source',X.source,'phone',(SELECT phone_mask FROM student_identity WHERE student_id=X.id),'email',(SELECT email_mask FROM student_identity WHERE student_id=X.id))";
  return all(`SELECT q.id,q.score,q.reasons,q.created_at,${pick2.replaceAll("X.", "s.")} AS a,${pick2.replaceAll("X.", "c.")} AS b FROM duplicates q JOIN students s ON s.id=q.student_id JOIN students c ON c.id=q.candidate_id
    WHERE q.status='open' AND c.merged_into IS NULL AND ${mine.sql} AND (c.owner_id IS NULL OR c.owner_id IN (SELECT id FROM users WHERE team_id=?)) ORDER BY q.score DESC`, ...mine.params, ctx.user.team_id).map((r) => ({ ...r, reasons: JSON.parse(r.reasons), a: JSON.parse(r.a), b: JSON.parse(r.b) }));
}
function resolveDuplicate(ctx, id, decision, reason2) {
  if (!listDuplicates(ctx).some((d) => d.id === id)) throw conflict("This pair has already been reviewed, or is outside your team.");
  tx(() => {
    const d = get("SELECT * FROM duplicates WHERE id=?", id), a = get("SELECT * FROM students WHERE id=?", d.student_id), b = get("SELECT * FROM students WHERE id=?", d.candidate_id);
    if (decision === "merge") {
      const [keep, gone] = a.created_at < b.created_at ? [a, b] : [b, a];
      for (const t of ["interactions", "followups", "notes", "privacy_requests", "chat_sessions"]) run(`UPDATE ${t} SET student_id=? WHERE student_id=?`, keep.id, gone.id);
      const k = get("SELECT * FROM student_identity WHERE student_id=?", keep.id), g = get("SELECT * FROM student_identity WHERE student_id=?", gone.id);
      if (k && g) {
        for (const f of ["phone", "email"]) if (!k[f + "_enc"] && g[f + "_enc"]) run(`UPDATE student_identity SET ${f}_enc=?,${f}_bidx=?,${f}_mask=? WHERE student_id=?`, g[f + "_enc"], g[f + "_bidx"], g[f + "_mask"], keep.id);
      }
      run("DELETE FROM student_identity WHERE student_id=?", gone.id);
      for (const p of currentPreferences(gone.id)) if (p.status === "opted_out") run("INSERT INTO preferences(student_id,channel,purpose,status,source,recorded_by,recorded_at) VALUES(?,?,?,?,?,?,?)", keep.id, p.channel, p.purpose, p.status, `Carried over from ${gone.ref}`, ctx.user.id, now());
      const first = [keep.first_response_at, gone.first_response_at].filter(Boolean).sort()[0] ?? null;
      run("UPDATE students SET last_interaction_at=MAX(last_interaction_at,?), first_response_at=?, programme_id=COALESCE(programme_id,?), campus_id=COALESCE(campus_id,?), legal_hold=MAX(legal_hold,?), version=version+1, updated_at=? WHERE id=?", gone.last_interaction_at, first, gone.programme_id, gone.campus_id, gone.legal_hold, now(), keep.id);
      run("UPDATE students SET merged_into=?, owner_id=NULL, version=version+1, updated_at=? WHERE id=?", keep.id, now(), gone.id);
      run("UPDATE reassign_requests SET status='declined', resolved_by=?, resolved_at=? WHERE student_id=? AND status='open'", ctx.user.id, now(), gone.id);
      run("UPDATE duplicates SET status='merged', resolved_by=?, resolved_at=?, resolution='Other record was merged' WHERE status='open' AND (student_id=? OR candidate_id=?)", ctx.user.id, now(), gone.id, gone.id);
      audit(ctx, { action: "Duplicate records merged", targetType: "student", target: keep.ref, reason: `${gone.ref} merged in. ${reason2}` });
    } else audit(ctx, { action: "Duplicate dismissed", targetType: "student", target: a.ref, reason: `Different person from ${b.ref}. ${reason2}` });
    run("UPDATE duplicates SET status=?, resolved_by=?, resolved_at=?, resolution=? WHERE id=?", decision === "merge" ? "merged" : "distinct", ctx.user.id, now(), reason2, id);
  });
  return { ok: true };
}
function previewDuplicates(ctx, i) {
  const sc = scope(ctx.user);
  return findDuplicates(i).map((d) => {
    const visible = get(`SELECT 1 FROM students s WHERE s.id=? AND ${sc.sql}`, d.student.id, ...sc.params);
    return visible ? { ref: d.student.ref, name: d.student.name, score: d.score, reasons: d.reasons } : { ref: null, name: "A record outside your scope", score: d.score, reasons: d.reasons };
  });
}
function savePreference(ctx, ref, i, s = studentInScope(ctx, ref)) {
  tx(() => {
    run("INSERT INTO preferences(student_id,channel,purpose,status,source,recorded_by,recorded_at) VALUES(?,?,?,?,?,?,?)", s.id, i.channel, i.purpose, i.status, i.source, ctx.user.id || null, now());
    audit(ctx, { action: "Communication preference changed", targetType: "student", target: s.ref, reason: `${i.channel}, ${i.purpose}: ${i.status === "allowed" ? "allowed" : "opted out"}. ${i.source}` });
  });
  return { preferences: currentPreferences(s.id) };
}
function addNote(ctx, ref, body) {
  const s = studentInScope(ctx, ref);
  tx(() => {
    run("INSERT INTO notes(id,student_id,author_id,body,at) VALUES(?,?,?,?,?)", uuid(), s.id, ctx.user.id, body, now());
    audit(ctx, { action: "Counselling note added", targetType: "student", target: s.ref });
  });
  return { ok: true };
}

// server/src/allocation.ts
var WEIGHTS = { workload: 60, overdue: 20, awaiting: 20 };
function candidatesFor(s, teamId) {
  const t = now(), st = settings();
  return all("SELECT * FROM users WHERE role='counsellor' AND active=1 AND team_id=? ORDER BY name", teamId).map((u) => {
    const blockers = [];
    if (!u.available) blockers.push("Marked as unavailable");
    if (s.programme_id && !get("SELECT 1 FROM user_programmes WHERE user_id=? AND programme_id=?", u.id, s.programme_id)) blockers.push("Does not cover this programme");
    if (s.campus_id && !get("SELECT 1 FROM user_campuses WHERE user_id=? AND campus_id=?", u.id, s.campus_id)) blockers.push("Does not cover this campus");
    if (!get("SELECT 1 FROM user_languages WHERE user_id=? AND language=?", u.id, s.language)) blockers.push(`Does not speak ${s.language}`);
    const c = get("SELECT reason FROM user_conflicts WHERE user_id=? AND student_id=?", u.id, s.id);
    if (c) blockers.push(`Conflict of interest: ${c.reason}`);
    const active = get("SELECT COUNT(*) n FROM students WHERE owner_id=? AND stage NOT IN ('enrolled','closed')", u.id).n;
    if (active >= u.capacity) blockers.push("At full capacity");
    const overdue = get("SELECT COUNT(*) n FROM followups WHERE owner_id=? AND status='open' AND due_at < ?", u.id, t).n;
    const awaiting = all("SELECT created_at FROM students WHERE owner_id=? AND first_response_at IS NULL AND stage='new'", u.id).filter((x) => workingMinutes(Date.parse(x.created_at), Date.now(), st.hours) > st.firstResponseMinutes).length;
    const parts = { workload: Math.round(WEIGHTS.workload * Math.min(1, active / u.capacity)), overdue: Math.round(WEIGHTS.overdue * Math.min(1, overdue / 10)), awaiting: Math.round(WEIGHTS.awaiting * Math.min(1, awaiting / 5)) };
    return { id: u.id, name: u.name, eligible: !blockers.length, blockers, active, capacity: u.capacity, overdue, awaiting, score: parts.workload + parts.overdue + parts.awaiting, parts };
  }).sort((a, b) => Number(b.eligible) - Number(a.eligible) || a.score - b.score || a.active - b.active || a.name.localeCompare(b.name));
}
function suggestion(s, teamId) {
  const list = candidatesFor(s, teamId), best = list.find((c) => c.eligible);
  const others = list.filter((c) => c.eligible).length - 1;
  return {
    candidates: list,
    suggested: best ? { id: best.id, name: best.name } : null,
    reason: best ? `${best.name} covers this programme, campus and language, and has the lightest load of ${others + 1} eligible counsellor${others ? "s" : ""}: ${best.active} of ${best.capacity} active cases, ${best.overdue} overdue follow-ups, ${best.awaiting} late first replies.` : "Nobody in your team meets every rule. Choose someone and record why, or ask another team."
  };
}
function explain(ctx, ref) {
  const s = studentInScope(ctx, ref);
  return { ref: s.ref, name: s.name, version: s.version, owner_id: s.owner_id, weights: WEIGHTS, ...suggestion(s, ctx.user.team_id) };
}
function assign(ctx, ref, i) {
  studentInScope(ctx, ref);
  return tx(() => {
    const s = studentInScope(ctx, ref);
    if (s.version !== i.version) throw conflict();
    const sg = suggestion(s, ctx.user.team_id), to = sg.candidates.find((c2) => c2.id === i.toUserId);
    if (!to) throw bad("Choose a counsellor from your team.");
    if (to.id === s.owner_id) throw bad(`${to.name} already owns this student.`);
    const mode2 = sg.suggested?.id === to.id && !s.owner_id ? "suggested" : "override";
    if (mode2 === "override" && !i.reason) throw bad("Record why you are not using the suggestion, or why the owner is changing.", { reason: "Required" });
    const c = to.blockers.find((b) => b.startsWith("Conflict"));
    if (c) throw bad(`${to.name} cannot take this student. ${c}.`);
    apply(ctx, s, to, mode2, i.reason ?? sg.reason);
    return { version: s.version + 1, mode: mode2, owner: to.name };
  });
}
function apply(ctx, s, to, mode2, reason2) {
  const t = now();
  run("UPDATE students SET owner_id=?, version=version+1, updated_at=? WHERE id=?", to.id, t, s.id);
  run("UPDATE followups SET owner_id=? WHERE student_id=? AND status='open'", to.id, s.id);
  run("INSERT INTO assignments(id,student_id,from_user,to_user,mode,reason,factors,by_user,at) VALUES(?,?,?,?,?,?,?,?,?)", uuid(), s.id, s.owner_id, to.id, mode2, reason2, JSON.stringify({ score: to.score, parts: to.parts, blockers: to.blockers, weights: WEIGHTS }), ctx.user.id, t);
  run("UPDATE reassign_requests SET status='approved', resolved_by=?, resolved_at=? WHERE student_id=? AND status='open'", ctx.user.id, t, s.id);
  audit(ctx, { action: s.owner_id ? "Lead reassigned" : "Lead assigned", targetType: "student", target: s.ref, reason: `To ${to.name} (${mode2 === "override" ? "manual choice" : "suggested"}). ${reason2}` });
}
function assignAll(ctx) {
  return tx(() => {
    const sc = scope(ctx.user), done = [], skipped = [];
    for (const s of all(`SELECT s.* FROM students s WHERE ${sc.sql} AND s.owner_id IS NULL AND s.stage NOT IN ('enrolled','closed') AND s.erased_at IS NULL ORDER BY s.created_at`, ...sc.params)) {
      const sg = suggestion(s, ctx.user.team_id);
      if (!sg.suggested) {
        skipped.push({ ref: s.ref, name: s.name });
        continue;
      }
      apply(ctx, s, sg.candidates.find((c) => c.id === sg.suggested.id), "suggested", sg.reason);
      done.push({ ref: s.ref, name: s.name, owner: sg.suggested.name });
    }
    return { done, skipped };
  });
}
function overview(ctx) {
  const sc = scope(ctx.user);
  return {
    unassigned: all(`SELECT s.ref,s.name,s.language,s.source,s.priority,s.created_at,s.version,p.code AS programme,c.name AS campus FROM students s LEFT JOIN programmes p ON p.id=s.programme_id LEFT JOIN campuses c ON c.id=s.campus_id WHERE ${sc.sql} AND s.owner_id IS NULL AND s.stage NOT IN ('enrolled','closed') AND s.erased_at IS NULL ORDER BY s.created_at`, ...sc.params),
    team: candidatesFor({ id: "", programme_id: null, campus_id: null, language: "English" }, ctx.user.team_id).map(({ id, name, active, capacity, overdue, awaiting }) => ({ id, name, active, capacity, overdue, awaiting, available: get("SELECT available FROM users WHERE id=?", id).available, languages: all("SELECT language FROM user_languages WHERE user_id=? ORDER BY language", id).map((x) => x.language), programmes: all("SELECT p.code FROM user_programmes u JOIN programmes p ON p.id=u.programme_id WHERE u.user_id=? ORDER BY p.code", id).map((x) => x.code) })).sort((a, b) => a.name.localeCompare(b.name)),
    requests: all(`SELECT r.id,r.reason,r.at,u.name AS requested_by,s.ref,s.name FROM reassign_requests r JOIN students s ON s.id=r.student_id JOIN users u ON u.id=r.requested_by WHERE r.status='open' AND ${sc.sql} ORDER BY r.at`, ...sc.params),
    recent: all(`SELECT a.at,a.mode,a.reason,s.ref,s.name,t.name AS to_user,f.name AS from_user FROM assignments a JOIN students s ON s.id=a.student_id JOIN users t ON t.id=a.to_user LEFT JOIN users f ON f.id=a.from_user WHERE ${sc.sql} ORDER BY a.at DESC LIMIT 12`, ...sc.params)
  };
}
function setAvailability(ctx, id, available) {
  const u = get("SELECT * FROM users WHERE id=? AND team_id=? AND role='counsellor'", id, ctx.user.team_id);
  if (!u) throw bad("That counsellor is not in your team.");
  tx(() => {
    run("UPDATE users SET available=? WHERE id=?", Number(available), id);
    audit(ctx, { action: "Counsellor availability changed", targetType: "user", target: u.email, reason: available ? "Available" : "Unavailable" });
  });
  return { ok: true };
}
function requestReassign(ctx, ref, reason2) {
  const s = studentInScope(ctx, ref);
  if (get("SELECT 1 FROM reassign_requests WHERE student_id=? AND status='open'", s.id)) throw conflict("A request for this student is already open.");
  tx(() => {
    run("INSERT INTO reassign_requests(id,student_id,requested_by,reason,at) VALUES(?,?,?,?,?)", uuid(), s.id, ctx.user.id, reason2, now());
    audit(ctx, { action: "Reassignment requested", targetType: "student", target: s.ref, reason: reason2 });
  });
  return { ok: true };
}
function declineReassign(ctx, id, reason2) {
  const sc = scope(ctx.user), r = get(`SELECT r.*,s.ref FROM reassign_requests r JOIN students s ON s.id=r.student_id WHERE r.id=? AND r.status='open' AND ${sc.sql}`, id, ...sc.params);
  if (!r) throw conflict("This request has already been handled.");
  tx(() => {
    run("UPDATE reassign_requests SET status='declined', resolved_by=?, resolved_at=? WHERE id=?", ctx.user.id, now(), id);
    audit(ctx, { action: "Reassignment declined", targetType: "student", target: r.ref, reason: reason2 });
  });
  return { ok: true };
}

// server/src/gateway.ts
import * as crypto3 from "node:crypto";
var iso = (v) => {
  const d = new Date(typeof v === "number" || /^\d{9,11}$/.test(String(v)) ? Number(v) * 1e3 : String(v));
  if (isNaN(+d)) throw bad("The event has no valid time.");
  return d.toISOString();
};
var text = (v, max = 4e3) => {
  if (typeof v !== "string" || !v.trim()) throw bad("The event has no usable content.");
  return v.trim().slice(0, max);
};
var phone = (v) => {
  const p = normalisePhone(String(v ?? ""));
  if (!/^\d{10}$/.test(p)) throw bad("The event has no valid phone number.");
  return p;
};
var mail = (v) => {
  const e = String(v ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) || e.length > 200) throw bad("The event has no valid email address.");
  return e;
};
var ADAPTERS = {
  // The published WhatsApp Cloud API webhook shape and its X-Hub-Signature-256 scheme.
  whatsapp: {
    provider: "whatsapp-cloud",
    scheme: "meta",
    parse(p) {
      const v = p?.entry?.[0]?.changes?.[0]?.value, m = v?.messages?.[0];
      return { provider: this.provider, channel: "whatsapp", eventId: text(m?.id, 200), occurredAt: iso(m?.timestamp), kind: "WhatsApp message", body: text(m?.text?.body), contact: { phone: phone(m?.from), name: v?.contacts?.[0]?.profile?.name } };
    },
    sample: (c, body, id) => ({ object: "whatsapp_business_account", entry: [{ id: "demo", changes: [{ field: "messages", value: { messaging_product: "whatsapp", contacts: [{ profile: { name: c.name }, wa_id: "91" + c.phone }], messages: [{ id, from: "91" + c.phone, timestamp: String(Math.floor(Date.now() / 1e3)), type: "text", text: { body } }] } }] }] })
  },
  phone: {
    provider: "telephony",
    scheme: "educrm",
    parse(p) {
      const s = Number(p?.duration_seconds) || 0;
      return { provider: this.provider, channel: "phone", eventId: text(p?.call_id, 200), occurredAt: iso(p?.started_at), kind: p?.status === "missed" ? "Missed call" : "Incoming call", body: p?.status === "missed" ? "The student called and nobody answered." : `${p?.summary ? text(p.summary) + " " : ""}Call lasted ${Math.floor(s / 60)} min ${s % 60} s.`, contact: { phone: phone(p?.from), name: p?.caller_name } };
    },
    sample: (c, body, id) => ({ call_id: id, from: "+91" + c.phone, caller_name: c.name, status: "completed", started_at: now(), duration_seconds: 184, summary: body })
  },
  sms: {
    provider: "sms",
    scheme: "educrm",
    parse(p) {
      return { provider: this.provider, channel: "sms", eventId: text(p?.message_id, 200), occurredAt: iso(p?.received_at), kind: "SMS received", body: text(p?.text), contact: { phone: phone(p?.from) } };
    },
    sample: (c, body, id) => ({ message_id: id, from: c.phone, text: body, received_at: now() })
  },
  email: {
    provider: "email",
    scheme: "educrm",
    parse(p) {
      return { provider: this.provider, channel: "email", eventId: text(p?.message_id, 200), occurredAt: iso(p?.date), kind: "Email received", body: `${p?.subject ? text(p.subject, 200) + "\n" : ""}${text(p?.text)}`, contact: { email: mail(p?.from?.email), name: p?.from?.name } };
    },
    sample: (c, body, id) => ({ message_id: id, from: { email: c.email, name: c.name }, subject: "Admission question", text: body, date: now() })
  },
  video: {
    provider: "video",
    scheme: "educrm",
    parse(p) {
      return { provider: this.provider, channel: "video", eventId: text(p?.event_id, 200), occurredAt: iso(p?.ended_at), kind: "Video session", body: `${p?.summary ? text(p.summary) + " " : ""}Session lasted ${Number(p?.duration_minutes) || 0} min.`, contact: { email: mail(p?.attendee?.email), name: p?.attendee?.name } };
    },
    sample: (c, body, id) => ({ event_id: id, attendee: { email: c.email, name: c.name }, ended_at: now(), duration_minutes: 25, summary: body })
  }
};
var secret = (ch) => {
  const s = process.env["WEBHOOK_SECRET_" + ch.toUpperCase()];
  if (s) return s;
  return demo ? derive("webhook-" + ch).toString("hex") : null;
};
var mode = (ch) => ["website", "chat", "walk_in"].includes(ch) ? "live" : process.env["WEBHOOK_SECRET_" + ch.toUpperCase()] ? "configured" : demo ? "simulated" : "off";
var hmac = (key, v) => "sha256=" + crypto3.createHmac("sha256", key).update(v).digest("hex");
var tally = (ch, outcome) => run("INSERT INTO gateway_counters(channel,outcome,n,last_at) VALUES(?,?,1,?) ON CONFLICT(channel,outcome) DO UPDATE SET n=n+1,last_at=excluded.last_at", ch, outcome, now());
function sign(ch, raw) {
  const k = secret(ch), ts = String(Math.floor(Date.now() / 1e3));
  return ADAPTERS[ch].scheme === "meta" ? { "x-hub-signature-256": hmac(k, raw) } : { "x-educrm-timestamp": ts, "x-educrm-signature": hmac(k, ts + "." + raw) };
}
function receive(ch, headers, raw, ip = "", simulated = false) {
  const a = Object.hasOwn(ADAPTERS, ch) ? ADAPTERS[ch] : null, k = a && secret(ch);
  if (!a || !k) throw new HttpError(404, "channel_off", "This channel is not connected.");
  const reject = (why) => {
    tally(ch, "rejected");
    if (!limited("rej:" + ch + ip, 10, 6e4)) audit({ ...SYSTEM, ip }, { action: "Provider event rejected", targetType: "channel", target: ch, result: "denied", reason: why });
    return new HttpError(401, "bad_signature", "The event signature could not be verified.");
  };
  if (a.scheme === "meta") {
    if (!safeEqual(String(headers["x-hub-signature-256"] ?? ""), hmac(k, raw))) throw reject("Signature does not match");
  } else {
    const ts = String(headers["x-educrm-timestamp"] ?? "");
    if (!safeEqual(String(headers["x-educrm-signature"] ?? ""), hmac(k, ts + "." + raw))) throw reject("Signature does not match");
    if (Math.abs(Date.now() / 1e3 - Number(ts)) > 300) throw reject("Timestamp is more than five minutes old");
  }
  let p;
  try {
    p = JSON.parse(raw);
  } catch {
    throw bad("The event is not valid JSON.");
  }
  if (ch === "whatsapp" && !p?.entry?.[0]?.changes?.[0]?.value?.messages) {
    tally(ch, "ignored");
    return { accepted: true, ignored: true };
  }
  const e = a.parse(p), id = uuid();
  const ins = run("INSERT OR IGNORE INTO gateway_events(id,provider,channel,event_id,received_at,status,event_enc,simulated) VALUES(?,?,?,?,?,'accepted',?,?)", id, e.provider, ch, e.eventId, now(), encrypt(JSON.stringify(e)), Number(simulated));
  if (!ins.changes) {
    tally(ch, "duplicate");
    return { accepted: true, duplicate: true };
  }
  tally(ch, "accepted");
  const r = processEvent(id);
  return { accepted: true, duplicate: false, ...r };
}
function processEvent(id) {
  try {
    return tx(() => {
      const g = get("SELECT * FROM gateway_events WHERE id=? AND status IN ('accepted','retry')", id);
      if (!g) return { status: "skipped" };
      const e = JSON.parse(decrypt(g.event_enc)), hits = matchContact(e.contact);
      if (hits.length > 1) {
        run("UPDATE gateway_events SET status='needs_review', attempts=attempts+1 WHERE id=?", id);
        return { status: "needs_review" };
      }
      const s = hits[0] ?? createLead(SYSTEM, { name: e.contact.name?.slice(0, 80) || "Name not given", phone: e.contact.phone, email: e.contact.email, source: e.channel, channel: e.channel, kind: e.kind, message: e.body, at: now(), simulated: !!g.simulated, gatewayEventId: id });
      if (hits[0]) addInteraction({ studentId: s.id, channel: e.channel, direction: "inbound", kind: e.kind, body: e.body, at: e.occurredAt > now() ? now() : e.occurredAt, simulated: !!g.simulated, gatewayEventId: id });
      run("UPDATE gateway_events SET status='processed', attempts=attempts+1, error=NULL, student_id=? WHERE id=?", s.id, id);
      return { status: "processed", ref: s.ref };
    });
  } catch (err) {
    const n = get("SELECT attempts FROM gateway_events WHERE id=?", id).attempts + 1, dead = n >= 5;
    run("UPDATE gateway_events SET status=?, attempts=?, error=?, next_at=? WHERE id=?", dead ? "dead_letter" : "retry", n, String(err.message).slice(0, 200), new Date(Date.now() + 2 ** n * 5e3).toISOString(), id);
    if (dead) audit(SYSTEM, { action: "Channel event could not be processed", targetType: "channel", target: id, result: "alert", reason: "Moved to the failed queue after five attempts" });
    return { status: dead ? "dead_letter" : "retry" };
  }
}
function matchContact(c) {
  return all(
    "SELECT DISTINCT s.* FROM students s JOIN student_identity d ON d.student_id=s.id WHERE s.merged_into IS NULL AND s.erased_at IS NULL AND ((? IS NOT NULL AND d.phone_bidx=?) OR (? IS NOT NULL AND d.email_bidx=?))",
    ...[c.phone ? blindIndex("phone", c.phone) : null, c.email ? blindIndex("email", c.email) : null].flatMap((x) => [x, x])
  );
}
function retryDue() {
  for (const g of all("SELECT id FROM gateway_events WHERE (status='retry' AND next_at <= ?) OR (status='accepted' AND received_at < ?) LIMIT 50", now(), new Date(Date.now() - 6e4).toISOString())) processEvent(g.id);
}
function unmatched(ctx) {
  const mine = scope(ctx.user);
  return all("SELECT id,channel,received_at,event_enc FROM gateway_events WHERE status='needs_review' ORDER BY received_at").map((g) => {
    const e = JSON.parse(decrypt(g.event_enc));
    const options = matchContact(e.contact).filter((s) => get(`SELECT 1 FROM students s WHERE s.id=? AND ${mine.sql}`, s.id, ...mine.params));
    return { id: g.id, channel: g.channel, received_at: g.received_at, body: e.body, contact: e.contact.phone ? maskPhone(e.contact.phone) : e.contact.email ? maskEmail(e.contact.email) : "", options: options.map((s) => ({ ref: s.ref, name: s.name })) };
  }).filter((x) => x.options.length);
}
function linkEvent(ctx, id, ref) {
  const s = studentInScope(ctx, ref);
  return tx(() => {
    const g = get("SELECT * FROM gateway_events WHERE id=? AND status='needs_review'", id);
    if (!g) throw conflict("This message has already been linked.");
    const e = JSON.parse(decrypt(g.event_enc));
    if (!matchContact(e.contact).some((m) => m.id === s.id)) throw bad("That student does not share this contact detail.");
    addInteraction({ studentId: s.id, channel: e.channel, direction: "inbound", kind: e.kind, body: e.body, at: e.occurredAt, simulated: !!g.simulated, gatewayEventId: id });
    run("UPDATE gateway_events SET status='processed', student_id=? WHERE id=?", s.id, id);
    audit(ctx, { action: "Message linked to student", targetType: "student", target: s.ref, reason: `Shared contact detail, ${g.channel}` });
    return { ok: true };
  });
}
function simulate(ctx, i) {
  if (!demo) throw new HttpError(404, "not_found", "The simulator only exists in demo mode.");
  let c;
  if (i.ref) {
    const s = studentInScope(ctx, i.ref), d = get("SELECT * FROM student_identity WHERE student_id=?", s.id);
    c = { name: s.name, phone: d?.phone_enc ? decrypt(d.phone_enc) : null, email: d?.email_enc ? decrypt(d.email_enc) : null };
  } else {
    const n = crypto3.randomInt(1e4, 99999);
    c = { name: `Test Caller ${n}`, phone: "00009" + n, email: `caller${n}@example.test` };
  }
  if (["phone", "whatsapp", "sms"].includes(i.channel) && !c.phone) throw bad("This student has no phone number on record.");
  if (["email", "video"].includes(i.channel) && !c.email) throw bad("This student has no email address on record.");
  const raw = JSON.stringify(ADAPTERS[i.channel].sample(c, i.body, "sim-" + token(9))), headers = sign(i.channel, raw);
  if (i.test === "forged") {
    try {
      receive(i.channel, headers, raw.replace(i.body.slice(0, 1), "#"), ctx.ip, true);
    } catch (e) {
      return { accepted: false, message: e.message };
    }
  }
  const first = receive(i.channel, headers, raw, ctx.ip, true);
  return i.test === "replay" ? { ...first, replay: receive(i.channel, headers, raw, ctx.ip, true) } : first;
}
function sendMessage(ctx, ref, i) {
  const s = studentInScope(ctx, ref);
  if (s.erased_at) throw bad("This student's data has been erased.");
  if (mode(i.channel) === "off") throw bad("This channel is not connected.");
  const pref = currentPreferences(s.id).find((p) => p.channel === i.channel && p.purpose === i.purpose);
  if (pref?.status !== "allowed") {
    audit(ctx, { action: "Message blocked by student preference", targetType: "student", target: s.ref, result: "denied", reason: `${i.channel}, ${i.purpose}` });
    throw new HttpError(403, "opted_out", `This student has not agreed to ${i.purpose === "marketing" ? "promotional" : "admission"} messages on this channel.`);
  }
  const d = get("SELECT * FROM student_identity WHERE student_id=?", s.id);
  if (["whatsapp", "sms"].includes(i.channel) && !d?.phone_enc) throw bad("No phone number is on record.");
  if (i.channel === "email" && !d?.email_enc) throw bad("No email address is on record.");
  if (i.channel === "chat" && !get("SELECT 1 FROM chat_sessions WHERE student_id=? AND expires_at > ?", s.id, now())) throw bad("This student has no open web chat. Use another channel.");
  return tx(() => {
    const live = i.channel === "chat";
    const id = addInteraction({ studentId: s.id, channel: i.channel, direction: "outbound", kind: "Message sent", body: i.body, authorId: ctx.user.id, delivery: live ? "delivered" : "queued", simulated: !live });
    if (!live) run("INSERT INTO outbox(id,interaction_id,channel,status,next_at) VALUES(?,?,?,'queued',?)", uuid(), id, i.channel, now());
    markRead(s.id);
    audit(ctx, { action: "Message sent", targetType: "student", target: s.ref, reason: `${i.channel}, ${i.purpose}` });
    return { ok: true, simulated: !live };
  });
}
var markRead = (studentId) => run("UPDATE interactions SET read_at=? WHERE student_id=? AND read_at IS NULL", now(), studentId);
var simulatedSender = () => {
  if (!demo) throw new Error("No provider is connected for this channel");
};
function flushOutbox(send2 = simulatedSender) {
  for (const o of all("SELECT * FROM outbox WHERE status='queued' AND next_at <= ? LIMIT 50", now())) {
    try {
      send2(o);
      tx(() => {
        run("UPDATE outbox SET status='sent', attempts=attempts+1, error=NULL WHERE id=?", o.id);
        run("UPDATE interactions SET delivery='sent' WHERE id=?", o.interaction_id);
      });
    } catch (e) {
      const n = o.attempts + 1, dead = n >= 5;
      tx(() => {
        run("UPDATE outbox SET status=?, attempts=?, error=?, next_at=? WHERE id=?", dead ? "failed" : "queued", n, String(e.message).slice(0, 200), new Date(Date.now() + 2 ** n * 5e3).toISOString(), o.id);
        if (dead) run("UPDATE interactions SET delivery='failed' WHERE id=?", o.interaction_id);
      });
    }
  }
}
function logInteraction(ctx, ref, i) {
  const s = studentInScope(ctx, ref);
  const names = { phone: "Phone call", walk_in: "Campus visit", video: "Video session" };
  return tx(() => {
    addInteraction({ studentId: s.id, channel: i.channel, direction: i.direction, kind: names[i.channel], body: i.body + (i.minutes ? `
Lasted ${i.minutes} min.` : ""), authorId: ctx.user.id, read: true });
    if (i.direction === "inbound") {
      run("UPDATE students SET first_response_at=COALESCE(first_response_at,?) WHERE id=?", now(), s.id);
      if (s.stage === "new") {
        run("UPDATE students SET stage='contacted', stage_since=?, version=version+1 WHERE id=?", now(), s.id);
        run("INSERT INTO stage_history(id,student_id,from_stage,to_stage,reason,by_user,at) VALUES(?,?,'new','contacted','Conversation recorded',?,?)", uuid(), s.id, ctx.user.id, now());
      }
    }
    markRead(s.id);
    audit(ctx, { action: "Conversation recorded", targetType: "student", target: s.ref, reason: i.channel });
    return { ok: true };
  });
}
function inbox(ctx, q) {
  const sc = scope(ctx.user), w = [sc.sql, "s.erased_at IS NULL"], p = [...sc.params];
  if (q.channel) {
    w.push("EXISTS (SELECT 1 FROM interactions x WHERE x.student_id=s.id AND x.channel=?)");
    p.push(q.channel);
  }
  if (q.view === "unread") w.push("EXISTS (SELECT 1 FROM interactions x WHERE x.student_id=s.id AND x.read_at IS NULL)");
  if (q.view === "unassigned") w.push("s.owner_id IS NULL");
  if (q.q) {
    w.push("(s.name LIKE ? ESCAPE '\\' OR s.ref LIKE ? ESCAPE '\\')");
    const v = `%${q.q.replace(/[\\%_]/g, "\\$&")}%`;
    p.push(v, v);
  }
  const total = get(`SELECT COUNT(*) n FROM students s WHERE ${w.join(" AND ")}`, ...p).n, page = Math.max(1, Number(q.page) || 1), size = 25;
  const items = all(`SELECT s.ref,s.name,s.stage,s.priority,s.last_interaction_at,u.name AS owner,p.code AS programme,
    (SELECT json_object('channel',i.channel,'direction',i.direction,'body',substr(i.body,1,140),'kind',i.kind) FROM interactions i WHERE i.student_id=s.id ORDER BY i.occurred_at DESC LIMIT 1) AS last,
    (SELECT group_concat(DISTINCT i.channel) FROM interactions i WHERE i.student_id=s.id) AS channels,
    (SELECT COUNT(*) FROM interactions i WHERE i.student_id=s.id AND i.read_at IS NULL) AS unread
    FROM students s LEFT JOIN users u ON u.id=s.owner_id LEFT JOIN programmes p ON p.id=s.programme_id WHERE ${w.join(" AND ")} ORDER BY s.last_interaction_at DESC LIMIT ? OFFSET ?`, ...p, size, (page - 1) * size).map((r) => ({ ...r, last: JSON.parse(r.last ?? "null"), channels: (r.channels ?? "").split(",") }));
  return { items, total, page, pages: Math.max(1, Math.ceil(total / size)), modes: channelModes() };
}
function readThread(ctx, ref) {
  const s = studentInScope(ctx, ref);
  markRead(s.id);
  return { ok: true };
}
var channelModes = () => Object.fromEntries(["website", "chat", "walk_in", "phone", "whatsapp", "sms", "email", "video"].map((c) => [c, mode(c)]));
function health() {
  const c = all("SELECT * FROM gateway_counters"), n = (ch, o) => c.find((x) => x.channel === ch && x.outcome === o)?.n ?? 0;
  return {
    channels: Object.entries(channelModes()).map(([ch, m]) => ({ channel: ch, mode: m, accepted: n(ch, "accepted"), duplicate: n(ch, "duplicate"), rejected: n(ch, "rejected"), last_at: c.filter((x) => x.channel === ch).map((x) => x.last_at).sort().at(-1) ?? null })),
    waiting: get("SELECT COUNT(*) n FROM gateway_events WHERE status IN ('accepted','retry')").n,
    review: get("SELECT COUNT(*) n FROM gateway_events WHERE status='needs_review'").n,
    failed: get("SELECT COUNT(*) n FROM gateway_events WHERE status='dead_letter'").n,
    outbox: get("SELECT COUNT(*) n FROM outbox WHERE status='queued'").n,
    outboxFailed: get("SELECT COUNT(*) n FROM outbox WHERE status='failed'").n
  };
}
function publicEnquiry(ip, i, viaChat) {
  if (limited("pub:" + ip, 8, 6e5)) throw new HttpError(429, "slow_down", "Too many enquiries from this connection. Try again in ten minutes.");
  const ch = viaChat ? "chat" : "website";
  tally(ch, "accepted");
  return tx(() => {
    const hits = matchContact({ phone: i.phone, email: i.email }), message = i.message;
    const same = hits.length === 1 ? hits[0] : null;
    const s = same ?? createLead({ ...SYSTEM, ip }, { name: i.name, phone: i.phone, email: i.email, programmeId: i.programmeId, campusId: i.campusId, language: i.language, source: ch, channel: ch, kind: viaChat ? "Chat message" : "Website enquiry", message, marketingOk: i.marketingOk, noticeVia: viaChat ? "Web chat" : "Website enquiry form" });
    if (same) addInteraction({ studentId: s.id, channel: ch, direction: "inbound", kind: viaChat ? "Chat message" : "Website enquiry", body: message });
    if (!viaChat) return { received: true };
    const t = token();
    run("INSERT INTO chat_sessions(token_hash,student_id,created_at,expires_at) VALUES(?,?,?,?)", sha256(t), s.id, now(), new Date(Date.now() + 24 * 36e5).toISOString());
    return { received: true, token: t };
  });
}
var chatSession = (t) => {
  const c = get("SELECT * FROM chat_sessions WHERE token_hash=? AND expires_at > ?", sha256(t), now());
  if (!c) throw new HttpError(401, "chat_ended", "This chat has ended. Start a new one.");
  return c;
};
function chatSend(t, body) {
  const c = chatSession(t);
  if (limited("chat:" + c.token_hash, 20, 6e4)) throw new HttpError(429, "slow_down", "You are sending messages too quickly.");
  addInteraction({ studentId: c.student_id, channel: "chat", direction: "inbound", kind: "Chat message", body });
  return { ok: true };
}
function chatRead(t) {
  const c = chatSession(t);
  return { messages: all("SELECT i.id,i.direction,i.body,i.occurred_at AS at FROM interactions i WHERE i.student_id=? AND i.channel='chat' AND i.occurred_at >= ? ORDER BY i.occurred_at", c.student_id, new Date(Date.parse(c.created_at) - 1e3).toISOString()) };
}
var demoStudent = () => {
  const id = get("SELECT value FROM settings WHERE key='demo_student'")?.value, s = id && get("SELECT id,ref,name,merged_into,erased_at FROM students WHERE id=?", id);
  return s && !s.erased_at && !s.merged_into ? s : null;
};
var demoStudentName = () => demoStudent()?.name ?? null;
function openStudentAccount(ip) {
  if (limited("portal:" + ip, 30, 6e5)) throw new HttpError(429, "slow_down", "Too many requests.");
  const s = demoStudent();
  if (!s) throw new HttpError(404, "not_found", "The student demo account is not available. Start again with fresh data.");
  const t = "p_" + token();
  tx(() => {
    run("INSERT INTO chat_sessions(token_hash,student_id,created_at,expires_at) VALUES(?,?,?,?)", sha256(t), s.id, now(), new Date(Date.now() + 8 * 36e5).toISOString());
    audit({ ...SYSTEM, ip }, { action: "Student demo account opened", targetType: "student", target: s.ref });
  });
  return { token: t };
}
function studentView(t) {
  if (!t.startsWith("p_")) throw new HttpError(401, "chat_ended", "Sign in again to see your application.");
  const c = chatSession(t), s = get("SELECT s.ref,s.name,s.stage,p.name AS programme,m.name AS campus,u.name AS counsellor FROM students s LEFT JOIN programmes p ON p.id=s.programme_id LEFT JOIN campuses m ON m.id=s.campus_id LEFT JOIN users u ON u.id=s.owner_id WHERE s.id=?", c.student_id);
  const done = new Set(all("SELECT item FROM application_items WHERE student_id=? AND done=1", c.student_id).map((x) => x.item)), from = get("SELECT MIN(created_at) AS at FROM chat_sessions WHERE student_id=?", c.student_id).at;
  return { ...s, checklist: APPLICATION_ITEMS.map((a) => ({ name: a.name, done: done.has(a.id) })), messages: all("SELECT id,direction,body,occurred_at AS at FROM interactions WHERE student_id=? AND channel='chat' AND occurred_at >= ? ORDER BY occurred_at", c.student_id, new Date(Date.parse(from) - 1e3).toISOString()) };
}

// server/src/analytics.ts
var RANK = { new: 0, contacted: 1, counselling_scheduled: 2, counselling_completed: 3, application_started: 4, application_submitted: 5, under_review: 6, admitted: 7, enrolled: 8 };
var MIN_CELL = 10;
var rate = (n, d) => ({ n, d, pct: d >= MIN_CELL ? Math.round(n / d * 1e3) / 10 : null });
var quantile = (a, q) => {
  if (!a.length) return null;
  const s = [...a].sort((x, y) => x - y), i = (s.length - 1) * q, l = Math.floor(i);
  return Math.round(s[l] + (s[Math.min(l + 1, s.length - 1)] - s[l]) * (i - l));
};
var wide = (ctx) => ctx.user.role === "manager" ? { sql: "s.merged_into IS NULL", params: [] } : scope(ctx.user);
function load(ctx, since, until = "9999") {
  const sc = wide(ctx);
  const rows = all(`SELECT s.id,s.created_at,s.first_response_at,s.stage,s.source,s.owner_id,p.code AS programme FROM students s LEFT JOIN programmes p ON p.id=s.programme_id WHERE ${sc.sql} AND s.created_at >= ? AND s.created_at < ?`, ...sc.params, since, until);
  const reached = /* @__PURE__ */ new Map();
  for (const h of all("SELECT student_id,to_stage FROM stage_history WHERE at >= ?", since)) if (h.to_stage in RANK) reached.set(h.student_id, Math.max(reached.get(h.student_id) ?? 0, RANK[h.to_stage]));
  return rows.map((r) => ({ ...r, reached: reached.get(r.id) ?? 0 }));
}
function response(rows) {
  const st = settings(), t = Date.now();
  const done = rows.filter((r) => r.first_response_at).map((r) => workingMinutes(Date.parse(r.created_at), Date.parse(r.first_response_at), st.hours));
  const late2 = rows.filter((r) => !r.first_response_at && r.stage !== "closed" && workingMinutes(Date.parse(r.created_at), t, st.hours) > st.firstResponseMinutes).length;
  return { median: quantile(done, 0.5), p90: quantile(done, 0.9), sla: rate(done.filter((m) => m <= st.firstResponseMinutes).length, done.length + late2), waitingLate: late2 };
}
function analytics(ctx, days) {
  const D = 864e5, since = new Date(Date.now() - days * D).toISOString(), prev = new Date(Date.now() - 2 * days * D).toISOString();
  const c = load(ctx, since), b = load(ctx, prev, since), at = (rows, n) => rows.filter((r) => r.reached >= n).length;
  const group = (key) => Object.values(c.reduce((a, r) => {
    const k = r[key] ?? "Not stated";
    (a[k] ??= { key: k, rows: [] }).rows.push(r);
    return a;
  }, {})).map((g) => ({ key: g.key, enquiries: g.rows.length, counselled: at(g.rows, 3), admitted: at(g.rows, 7), rate: rate(at(g.rows, 7), g.rows.length) })).sort((x, y) => y.enquiries - x.enquiries);
  const step = days <= 30 ? 3 : 7, trend = [];
  for (let i = Math.ceil(days / step) - 1; i >= 0; i--) {
    const lo = new Date(Date.now() - (i + 1) * step * D).toISOString(), hi = new Date(Date.now() - i * step * D).toISOString(), x = c.filter((r) => r.created_at >= lo && r.created_at < hi);
    trend.push({ from: istDate(Date.parse(lo) + D), enquiries: x.length, admitted: at(x, 7) });
  }
  const ids = new Set(c.map((r) => r.id)), inter = all("SELECT student_id,channel,direction FROM interactions WHERE occurred_at >= ?", since).filter((i) => ids.has(i.student_id));
  const asg = all("SELECT student_id,from_user FROM assignments WHERE at >= ?", since).filter((a) => ids.has(a.student_id));
  const reassigned = new Set(asg.filter((a) => a.from_user).map((a) => a.student_id)).size, assigned = new Set(asg.map((a) => a.student_id)).size;
  const dup = all("SELECT d.student_id FROM duplicates d WHERE d.status='merged' AND d.created_at >= ?", since), sc = wide(ctx);
  const captured = ctx.user.role === "manager" ? get("SELECT COUNT(*) n FROM students WHERE created_at >= ?", since).n : c.length;
  return {
    days,
    team: ctx.user.role === "team_lead",
    target: settings().firstResponseMinutes,
    enquiries: { now: c.length, before: b.length },
    funnel: [["Enquiries", 0], ["Contacted", 1], ["Counselled", 3], ["Application started", 4], ["Application submitted", 5], ["Admitted", 7], ["Enrolled", 8]].map(([name, n]) => ({ name, n: at(c, n) })),
    leadToCounselling: rate(at(c, 3), c.length),
    leadToCounsellingBefore: rate(at(b, 3), b.length),
    counsellingToAdmission: rate(at(c, 7), at(c, 3)),
    counsellingToAdmissionBefore: rate(at(b, 7), at(b, 3)),
    response: response(c),
    responseBefore: response(b),
    programmes: group("programme"),
    sources: group("source"),
    trend,
    channels: ["whatsapp", "phone", "email", "website", "chat", "sms", "video", "walk_in"].map((ch) => ({ key: ch, inbound: inter.filter((i) => i.channel === ch && i.direction === "inbound").length, outbound: inter.filter((i) => i.channel === ch && i.direction === "outbound").length })),
    reassignment: rate(reassigned, assigned),
    duplicates: rate(dup.length, captured),
    workload: workload(ctx),
    backlog: { unassigned: get(`SELECT COUNT(*) n FROM students s WHERE ${sc.sql} AND s.owner_id IS NULL AND s.stage NOT IN ('enrolled','closed')`, ...sc.params).n }
  };
}
function workload(ctx) {
  const team = ctx.user.role === "team_lead";
  return all(`SELECT u.id,u.name,u.capacity,u.available,t.name AS team,(SELECT COUNT(*) FROM students s WHERE s.owner_id=u.id AND s.stage NOT IN ('enrolled','closed')) AS active,
    (SELECT COUNT(*) FROM followups f WHERE f.owner_id=u.id AND f.status='open' AND f.due_at < ?) AS overdue,
    (SELECT COUNT(*) FROM interactions i WHERE i.author_id=u.id AND i.occurred_at >= ?) AS contacts7
    FROM users u LEFT JOIN teams t ON t.id=u.team_id WHERE u.role='counsellor' AND u.active=1 ${team ? "AND u.team_id=?" : ""} ORDER BY 1.0*active/u.capacity DESC`, now(), new Date(Date.now() - 7 * 864e5).toISOString(), ...team ? [ctx.user.team_id] : []);
}
function dashboard(ctx) {
  const role2 = ctx.user.role, st = settings();
  if (role2 === "manager") return { role: role2, ...analytics(ctx, 90), stages: STAGES.map((x) => ({ ...x, n: get("SELECT COUNT(*) n FROM students WHERE stage=? AND merged_into IS NULL", x.id).n })) };
  if (role2 === "it_admin" || role2 === "privacy_officer") {
    const wk = new Date(Date.now() - 7 * 864e5).toISOString();
    return {
      role: role2,
      denied: get("SELECT COUNT(*) n FROM audit_events WHERE result='denied' AND at>=?", wk).n,
      alerts: all("SELECT at,actor,action,target,reason FROM audit_events WHERE result='alert' ORDER BY seq DESC LIMIT 6"),
      recentDenied: all("SELECT at,actor,action,target,reason FROM audit_events WHERE result='denied' ORDER BY seq DESC LIMIT 6"),
      reveals: get("SELECT COUNT(*) n FROM audit_events WHERE action='Contact details revealed' AND at>=?", wk).n,
      devices: get("SELECT COUNT(*) n FROM devices WHERE status='active'").n,
      sessions: get("SELECT COUNT(*) n FROM sessions WHERE revoked_at IS NULL AND expires_at>? AND last_seen_at>?", now(), new Date(Date.now() - 18e5).toISOString()).n,
      requests: all("SELECT status,COUNT(*) n FROM privacy_requests GROUP BY status"),
      requestsLate: get("SELECT COUNT(*) n FROM privacy_requests WHERE status IN ('received','in_review') AND due_at < ?", now()).n,
      gateway: health()
    };
  }
  const sc = scope(ctx.user), count = (w, ...p) => get(`SELECT COUNT(*) n FROM students s WHERE ${sc.sql} AND ${w}`, ...sc.params, ...p).n;
  const waiting = all(`SELECT s.ref,s.name,s.created_at,s.owner_id,u.name AS owner FROM students s LEFT JOIN users u ON u.id=s.owner_id WHERE ${sc.sql} AND s.first_response_at IS NULL AND s.stage='new' ORDER BY s.created_at`, ...sc.params).map((s) => ({ ref: s.ref, name: s.name, owner: s.owner, minutesLeft: st.firstResponseMinutes - workingMinutes(Date.parse(s.created_at), Date.now(), st.hours) }));
  const fu = listFollowups(ctx, { bucket: "today" }), stalledAt = new Date(Date.now() - st.stalledDays * 864e5).toISOString();
  const urgent = all(`SELECT f.id,f.type,f.due_at,f.priority,f.status,s.ref,s.name,u.name AS owner FROM followups f JOIN students s ON s.id=f.student_id LEFT JOIN users u ON u.id=f.owner_id WHERE ${sc.sql} AND f.status='open' AND f.due_at < ? ORDER BY f.priority='high' DESC, f.due_at LIMIT 8`, ...sc.params, new Date(Date.now() + 864e5).toISOString()).map((f) => ({ ...f, bucket: bucketOf(f) }));
  const active = ["contacted", "counselling_scheduled", "counselling_completed"], apps = ["application_started", "application_submitted", "under_review"];
  const inList = (a) => `s.stage IN (${a.map((x) => `'${x}'`).join(",")})`;
  return {
    role: role2,
    target: st.firstResponseMinutes,
    stalledDays: st.stalledDays,
    waiting: waiting.slice(0, 6),
    followups: fu.counts,
    urgent,
    counts: { total: count("1"), new: count("s.stage='new'"), awaiting: waiting.length, late: waiting.filter((w) => w.minutesLeft < 0).length, counselling: count(inList(active)), applications: count(inList(apps)), admitted: count("s.stage IN ('admitted','enrolled')"), unassigned: count("s.owner_id IS NULL AND s.stage NOT IN ('enrolled','closed')"), stalled: count("s.stage NOT IN ('enrolled','closed') AND s.stage_since < ? AND s.last_interaction_at < ?", stalledAt, stalledAt) },
    unread: all(`SELECT s.ref,s.name,i.channel,i.body,MAX(i.occurred_at) AS at,COUNT(*) AS n FROM interactions i JOIN students s ON s.id=i.student_id WHERE ${sc.sql} AND i.read_at IS NULL GROUP BY s.id ORDER BY at DESC LIMIT 6`, ...sc.params).map((r) => ({ ...r, body: r.body.slice(0, 110) })),
    stages: STAGES.map((x) => ({ ...x, n: count("s.stage=?", x.id) })),
    response: response(load(ctx, new Date(Date.now() - 30 * 864e5).toISOString())),
    applications: all(`SELECT s.ref,s.name,s.stage,(SELECT COUNT(*) FROM application_items a WHERE a.student_id=s.id AND a.done=1) AS done FROM students s WHERE ${sc.sql} AND s.stage='application_started' ORDER BY s.stage_since LIMIT 5`, ...sc.params),
    ...role2 === "team_lead" ? { workload: workload(ctx), requests: get(`SELECT COUNT(*) n FROM reassign_requests r JOIN students s ON s.id=r.student_id WHERE r.status='open' AND ${sc.sql}`, ...sc.params).n } : {}
  };
}

// server/src/privacy.ts
var COLS = `r.id,r.ref,r.type,r.detail,r.status,r.identity_verified,r.received_at,r.due_at,r.closed_at,r.resolution,r.version,o.name AS owner,s.ref AS student_ref,s.name AS student_name,s.legal_hold,s.erased_at`;
var FROM = `FROM privacy_requests r JOIN students s ON s.id=r.student_id LEFT JOIN users o ON o.id=r.owner_id`;
var event = (id, what, by, at = now()) => run("INSERT INTO privacy_events(id,request_id,what,by_user,at) VALUES(?,?,?,?,?)", uuid(), id, what, by, at);
function createRequest(ctx, i) {
  const s = can(ctx.user, "privacy.manage") ? get("SELECT * FROM students WHERE ref=? AND merged_into IS NULL", i.studentRef.trim().toUpperCase()) : studentInScope(ctx, i.studentRef);
  if (!s) throw bad("No student has that reference.", { studentRef: "Not found" });
  if (s.erased_at) throw bad("This student's data has already been erased.");
  if (get("SELECT 1 FROM privacy_requests WHERE student_id=? AND type=? AND status IN ('received','in_review')", s.id, i.type)) throw conflict("An open request of this type already exists for this student.");
  return tx(() => {
    const id = uuid(), at = i.at ?? now(), ref = `PR-${1e3 + nextNumber("privacy")}`;
    run("INSERT INTO privacy_requests(id,ref,student_id,type,detail,received_at,due_at) VALUES(?,?,?,?,?,?,?)", id, ref, s.id, i.type, i.detail, at, new Date(Date.parse(at) + settings().privacyDays * 864e5).toISOString());
    event(id, "Request received", ctx.user.id || null, at);
    audit(ctx, { action: "Privacy request opened", targetType: "student", target: s.ref, reason: `${ref}: ${{ access: "copy of data", correction: "correction", erasure: "erasure", opt_out: "stop promotional messages" }[i.type]}`, at });
    return { ref };
  });
}
function listRequests(q) {
  const open = q.view !== "closed";
  return { items: all(`SELECT ${COLS} ${FROM} WHERE r.status ${open ? "IN" : "NOT IN"} ('received','in_review') ORDER BY ${open ? "r.due_at" : "r.closed_at DESC"} LIMIT 100`), counts: { open: get("SELECT COUNT(*) n FROM privacy_requests WHERE status IN ('received','in_review')").n, closed: get("SELECT COUNT(*) n FROM privacy_requests WHERE status NOT IN ('received','in_review')").n, late: get("SELECT COUNT(*) n FROM privacy_requests WHERE status IN ('received','in_review') AND due_at < ?", now()).n }, privacyDays: settings().privacyDays };
}
var find = (ref) => {
  const r = get(`SELECT ${COLS},r.student_id ${FROM} WHERE r.ref=?`, ref);
  if (!r) throw notFound();
  return r;
};
function readRequest(ctx, ref) {
  const r = find(ref);
  audit(ctx, { action: "Privacy request viewed", targetType: "student", target: r.student_ref, reason: r.ref });
  const { student_id, ...pub } = r;
  return { request: pub, preferences: currentPreferences(student_id), notices: all("SELECT version,language,given_via,at FROM notices WHERE student_id=? ORDER BY at DESC", student_id), history: all("SELECT e.what,e.at,u.name AS by FROM privacy_events e LEFT JOIN users u ON u.id=e.by_user WHERE e.request_id=? ORDER BY e.at DESC", r.id) };
}
function advanceRequest(ctx, ref, i) {
  const r = find(ref);
  if (r.version !== i.version) throw conflict();
  if (!["received", "in_review"].includes(r.status)) throw conflict("This request is already closed.");
  return tx(() => {
    const bump = (sql, ...p) => run(`UPDATE privacy_requests SET ${sql}, version=version+1 WHERE id=?`, ...p, r.id);
    let result = {};
    if (i.action === "take") {
      bump("owner_id=?, status='in_review'", ctx.user.id);
      event(r.id, `${ctx.user.name} took ownership`, ctx.user.id);
    } else if (i.action === "verify") {
      bump("identity_verified=1, status='in_review', owner_id=COALESCE(owner_id,?)", ctx.user.id);
      event(r.id, "Requester's identity confirmed", ctx.user.id);
    } else {
      if (!i.resolution) throw bad("Record how the request was resolved.", { resolution: "Required" });
      if (i.action === "complete") {
        if (!r.identity_verified) throw bad("Confirm the requester's identity first.");
        result = fulfil(ctx, r, i.correction);
      }
      bump("status=?, resolution=?, closed_at=?, owner_id=COALESCE(owner_id,?)", i.action === "complete" ? "completed" : "declined", i.resolution, now(), ctx.user.id);
      event(r.id, `${i.action === "complete" ? "Completed" : "Declined"}: ${i.resolution}`, ctx.user.id);
    }
    audit(ctx, { action: { take: "Privacy request assigned", verify: "Requester identity confirmed", complete: "Privacy request completed", decline: "Privacy request declined" }[i.action], targetType: "student", target: r.student_ref, reason: r.ref });
    return { ok: true, ...result };
  });
}
function fulfil(ctx, r, c) {
  const id = r.student_id, d = get("SELECT * FROM student_identity WHERE student_id=?", id);
  if (r.type === "access") return { copy: accessCopy(id, d) };
  if (r.type === "opt_out") {
    for (const p of currentPreferences(id)) if (p.status === "allowed" && p.purpose === "marketing") savePreference(ctx, r.student_ref, { channel: p.channel, purpose: p.purpose, status: "opted_out", source: r.ref }, { id, ref: r.student_ref });
    return {};
  }
  if (r.type === "correction") {
    if (!c) throw bad("Enter the corrected value.", { value: "Required" });
    const v = c.value.trim();
    if (c.field === "name") {
      if (v.length < 2) throw bad("Enter the full name.", { value: "Too short" });
      run("UPDATE students SET name=?, version=version+1, updated_at=? WHERE id=?", v, now(), id);
    } else {
      const ph = normalisePhone(v);
      if (c.field === "phone" && !/^\d{10}$/.test(ph)) throw bad("Enter a 10-digit phone number.", { value: "Not a valid phone number" });
      if (c.field === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) throw bad("Enter a valid email address.", { value: "Not a valid email address" });
      setIdentity(id, c.field === "phone" ? ph : d?.phone_enc && decrypt(d.phone_enc), c.field === "email" ? v.toLowerCase() : d?.email_enc && decrypt(d.email_enc));
    }
    return {};
  }
  if (r.legal_hold) throw bad("This record is under a legal hold, so it cannot be erased. Decline the request and explain why.");
  const t = now();
  run("DELETE FROM student_identity WHERE student_id=?", id);
  run("UPDATE students SET name='Erased student', stage=CASE WHEN stage IN ('enrolled') THEN stage ELSE 'closed' END, erased_at=?, version=version+1, updated_at=? WHERE id=?", t, t, id);
  run("UPDATE interactions SET body='Erased at the student''s request.', read_at=COALESCE(read_at,?) WHERE student_id=?", t, id);
  run("DELETE FROM notes WHERE student_id=?", id);
  run("DELETE FROM chat_sessions WHERE student_id=?", id);
  run("UPDATE gateway_events SET event_enc='' WHERE student_id=?", id);
  run("UPDATE followups SET note=NULL, status=CASE WHEN status='open' THEN 'cancelled' ELSE status END WHERE student_id=?", id);
  run("UPDATE duplicates SET status='distinct', resolution='Record erased', resolved_at=? WHERE status='open' AND (student_id=? OR candidate_id=?)", t, id, id);
  run("UPDATE reassign_requests SET status='declined', resolved_at=? WHERE status='open' AND student_id=?", t, id);
  for (const m of all("SELECT id FROM students WHERE merged_into=?", id)) run("UPDATE students SET name='Erased student', erased_at=? WHERE id=?", t, m.id);
  return {};
}
function accessCopy(id, d) {
  const s = get("SELECT s.*,p.name AS programme,c.name AS campus FROM students s LEFT JOIN programmes p ON p.id=s.programme_id LEFT JOIN campuses c ON c.id=s.campus_id WHERE s.id=?", id);
  return {
    reference: s.ref,
    name: s.name,
    phone: d?.phone_enc ? decrypt(d.phone_enc) : null,
    email: d?.email_enc ? decrypt(d.email_enc) : null,
    programme: s.programme,
    campus: s.campus,
    language: s.language,
    source: s.source,
    stage: s.stage,
    received: s.created_at,
    preferences: currentPreferences(id).map((p) => `${p.channel}, ${p.purpose}: ${p.status}`),
    messages: all("SELECT occurred_at,channel,direction,body FROM interactions WHERE student_id=? ORDER BY occurred_at", id),
    notes: all("SELECT at,body FROM notes WHERE student_id=? ORDER BY at", id)
  };
}

// server/src/seed.ts
import * as fs2 from "node:fs";
import * as path2 from "node:path";
var seed = 20261227;
var rnd = () => {
  seed = seed + 1831565813 | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
var pick = (a) => a[Math.floor(rnd() * a.length)];
var weighted = (a) => {
  let r = rnd() * a.reduce((s, x) => s + x[1], 0);
  for (const [v, w] of a) if ((r -= w) < 0) return v;
  return a[0][0];
};
var DEMO_USERS = [
  ["u-ananya", "Ananya Kapoor", "counsellor", "Works her own students", "t-north"],
  ["u-dev", "Dev Patel", "counsellor", "", "t-north"],
  ["u-farhan", "Farhan Ali", "counsellor", "", "t-north"],
  ["u-ritu", "Ritu Bansal", "counsellor", "", "t-north"],
  ["u-joseph", "Joseph Thomas", "counsellor", "", "t-south"],
  ["u-meera", "Meera Krishnan", "counsellor", "", "t-south"],
  ["u-rohan", "Rohan Mehta", "team_lead", "Allocates leads and clears exceptions", "t-north"],
  ["u-kavya", "Kavya Reddy", "team_lead", "", "t-south"],
  ["u-priya", "Priya Menon", "manager", "Sees totals, never individual students", null],
  ["u-arvind", "Arvind Rao", "it_admin", "Runs access, devices and the audit trail", null],
  ["u-leela", "Leela Fernandes", "privacy_officer", "Handles student data requests", null]
];
var FIRST = "Aarav Diya Kabir Meera Ishaan Sara Arjun Tara Vihaan Anika Reyansh Myra Aditya Kiara Rohan Navya Karthik Pooja Nikhil Shreya Imran Zoya Rahul Sneha Varun Aisha Manav Ira Siddharth Nandini Yash Ritika Harsh Fatima Gaurav Lakshmi Pranav Tanvi Omkar Divya".split(" ");
var LAST = "Sharma Iyer Verma Khan Rao Nair Das Joshi Gupta Menon Singh Pillai Kulkarni Banerjee Reddy Shetty Mishra Chawla Desai Bose Saxena Hegde Thakur Fernandes Malik Patil Sinha Ghosh Bhat Agarwal".split(" ");
var ASK = ["Could you share the eligibility criteria and fee structure?", "What is the last date to apply for the next intake?", "Is there a scholarship for students with work experience?", "I would like to know about placements and hostel facilities.", "Can I apply while my final results are pending?", "Do you accept a CAT score for this programme?", "I want to speak to someone about choosing the right specialisation.", "Is there an education loan desk on campus?"];
var REPLY = ["Shared the programme brochure and fee sheet.", "Explained the eligibility criteria and the next deadline.", "Sent the scholarship checklist and offered a counselling slot.", "Confirmed that provisional results are accepted at the application stage.", "Answered questions about hostel and placements, and agreed a time to talk again."];
var BACK = ["Thank you, this helps. I will discuss it with my parents.", "Can we talk on Saturday morning?", "I have uploaded two documents, please check.", "What documents are still pending from my side?", "I paid the fee, the receipt is attached.", "Is the interview online or on campus?"];
function seedReference() {
  for (const [id, n] of [["t-north", "North team"], ["t-south", "South team"]]) run("INSERT INTO teams VALUES(?,?)", id, n);
  for (const n of ["Bengaluru", "Mumbai", "Delhi"]) run("INSERT INTO campuses VALUES(?,?)", "c-" + n.toLowerCase(), n);
  for (const [c, n] of [["MBA", "Master of Business Administration"], ["BBA", "Bachelor of Business Administration"], ["MCA", "Master of Computer Applications"], ["EMBA", "Executive MBA"]]) run("INSERT INTO programmes VALUES(?,?,?)", "p-" + c.toLowerCase(), c, n);
}
function demoPassword() {
  if (process.env.DEMO_PASSWORD) return process.env.DEMO_PASSWORD;
  const f = path2.join(config.dataDir, "demo-password");
  if (!fs2.existsSync(f)) fs2.writeFileSync(f, token(9), { mode: 384 });
  return fs2.readFileSync(f, "utf8").trim();
}
function seedAdmin() {
  const email2 = process.env.ADMIN_EMAIL, pw = process.env.ADMIN_PASSWORD;
  if (!email2 || !pw || pw.length < 12) throw new Error("First start needs ADMIN_EMAIL and ADMIN_PASSWORD (12 characters or more).");
  tx(() => {
    seedReference();
    run("INSERT INTO users(id,email,name,role,password_hash,created_at) VALUES(?,?,'Administrator','it_admin',?,?)", uuid(), email2.toLowerCase(), hashPassword(pw), (/* @__PURE__ */ new Date()).toISOString());
  });
}
function seedDemo() {
  if (!demo) throw new Error("Demo data is only loaded in demo mode.");
  tx(() => {
    const NOW = Date.now(), D = 864e5, H = 36e5, iso2 = (t) => new Date(Math.min(t, NOW - 6e4)).toISOString(), h = defaults.hours;
    seedReference();
    const pw = hashPassword(demoPassword());
    for (const [id, name, role2, , team] of DEMO_USERS) run("INSERT INTO users(id,email,name,role,team_id,capacity,password_hash,created_at) VALUES(?,?,?,?,?,?,?,?)", id, name.toLowerCase().replace(" ", ".") + "@northfield.test", name, role2, team, id === "u-ritu" ? 25 : 40, pw, iso2(NOW - 200 * D));
    const cover = {
      "u-ananya": [["mba", "emba", "bba"], ["bengaluru", "mumbai"], ["English", "Hindi", "Kannada"]],
      "u-dev": [["mba", "mca", "bba"], ["bengaluru", "mumbai", "delhi"], ["English", "Hindi"]],
      "u-farhan": [["mca", "bba", "mba"], ["delhi", "mumbai"], ["English", "Hindi", "Bengali"]],
      "u-ritu": [["mba", "bba", "emba"], ["delhi", "bengaluru"], ["English", "Hindi"]],
      "u-joseph": [["mba", "mca", "emba"], ["bengaluru", "mumbai"], ["English", "Tamil", "Kannada"]],
      "u-meera": [["mba", "bba", "mca", "emba"], ["bengaluru", "mumbai", "delhi"], ["English", "Tamil", "Hindi", "Marathi"]]
    };
    for (const [u, [p, c, l]] of Object.entries(cover)) {
      for (const x of p) run("INSERT INTO user_programmes VALUES(?,?)", u, "p-" + x);
      for (const x of c) run("INSERT INTO user_campuses VALUES(?,?)", u, "c-" + x);
      for (const x of l) run("INSERT INTO user_languages VALUES(?,?)", u, x);
    }
    const who = (id) => ({ ...SYSTEM, user: { ...SYSTEM.user, ...get("SELECT id,name,role,team_id,email FROM users WHERE id=?", id) } });
    const counsellors = Object.keys(cover), used = /* @__PURE__ */ new Set();
    const load2 = (c) => get("SELECT COUNT(*) n FROM students WHERE owner_id=? AND stage NOT IN ('enrolled','closed')", c).n / (c === "u-ritu" ? 25 : 40);
    const nextOwner = (e) => rnd() < 0.3 ? pick(e) : [...e].sort((a, b) => load2(a) - load2(b))[0];
    const N = 236;
    for (let i = 0; i < N; i++) {
      let name = "";
      do
        name = pick(FIRST) + " " + pick(LAST);
      while (used.has(name));
      used.add(name);
      const age = i >= N - 12 ? rnd() * 0.9 : 1 + (1 - i / N) * 176 + rnd() * 5, day = NOW - age * D, created = i >= N - 12 ? day : Math.floor(day / D) * D + (4 + rnd() * 9) * H;
      const prog = weighted([["mba", 42], ["bba", 24], ["mca", 22], ["emba", 12]]), campus = weighted([["bengaluru", 45], ["mumbai", 30], ["delhi", 25]]);
      const source = weighted([["website", 28], ["whatsapp", 24], ["phone", 14], ["email", 10], ["walk_in", 9], ["chat", 6], ["sms", 3], ["video", 2], ["referral", 6]]), language2 = weighted([["English", 62], ["Hindi", 28], ["Tamil", 4], ["Kannada", 6]]);
      const s = createLead(SYSTEM, { name, phone: "00000" + String(1e4 + i * 367).slice(-5), email: name.toLowerCase().replace(" ", ".") + (i % 7 ? "" : i) + "@example.test", programmeId: "p-" + prog, campusId: "c-" + campus, source, language: language2, message: pick(ASK), marketingOk: rnd() < 0.55, at: iso2(created), simulated: !["website", "chat", "walk_in", "referral"].includes(source), noticeVia: ["website", "chat"].includes(source) ? "Website enquiry form" : void 0 });
      const exact = counsellors.filter((c) => cover[c][0].includes(prog) && cover[c][1].includes(campus) && cover[c][2].includes(language2));
      const eligible = exact.length ? exact : counsellors.filter((c) => cover[c][2].includes(language2));
      if (i >= N - 7) continue;
      const lead2 = (o) => cover[o] && ["u-joseph", "u-meera"].includes(o) ? "u-kavya" : "u-rohan", owner = nextOwner(eligible), t0 = Date.parse(s.created_at);
      run("UPDATE students SET owner_id=? WHERE id=?", owner, s.id);
      run("INSERT INTO assignments(id,student_id,to_user,mode,reason,by_user,at) VALUES(?,?,?,'suggested','Lightest load among eligible counsellors.',?,?)", uuid(), s.id, owner, lead2(owner), iso2(t0 + 6 * 6e4));
      if (i >= N - 12) continue;
      const replyCh = ["website", "referral", "walk_in"].includes(source) ? pick(["phone", "email", "whatsapp"]) : source;
      let t = addWorkingMinutes(t0, weighted([[8 + rnd() * 25, 48], [30 + rnd() * 28, 30], [65 + rnd() * 200, 22]]), h);
      if (t > NOW - H) continue;
      addInteraction({ studentId: s.id, channel: replyCh, direction: "outbound", kind: replyCh === "phone" ? "Phone call" : "Message sent", body: pick(REPLY), authorId: owner, at: iso2(t), delivery: "sent", simulated: true });
      const path_ = ["contacted", "counselling_scheduled", "counselling_completed", "application_started", "application_submitted", "under_review", "admitted", "enrolled"];
      const goal = weighted([[0, 20], [1, 13], [2, 14], [3, 16], [4, 7], [5, 10], [6, 6], [7, 9]]);
      let stage = "contacted", since = t;
      for (let k = 1; k <= goal; k++) {
        const nt = addWorkingMinutes(t, 240 + rnd() * 2400, h);
        if (nt > NOW - 2 * H) break;
        run("INSERT INTO stage_history(id,student_id,from_stage,to_stage,reason,by_user,at) VALUES(?,?,?,?,?,?,?)", uuid(), s.id, stage, path_[k], path_[k] === "admitted" ? "Offer approved by the admissions panel" : null, path_[k] === "admitted" ? lead2(owner) : owner, iso2(nt));
        stage = path_[k];
        since = t = nt;
        const ch = weighted([["whatsapp", 40], ["phone", 24], ["email", 18], ["video", 8], ["sms", 6], ["walk_in", 4]]);
        if (rnd() < 0.8) addInteraction({ studentId: s.id, channel: ch, direction: "inbound", kind: ch === "phone" ? "Incoming call" : ch === "video" ? "Video session" : ch === "walk_in" ? "Campus visit" : "Message received", body: pick(BACK), at: iso2(nt - H * 2), simulated: ch !== "walk_in", read: true });
        addInteraction({ studentId: s.id, channel: ch, direction: "outbound", kind: ch === "phone" ? "Phone call" : ch === "video" ? "Video session" : ch === "walk_in" ? "Campus visit" : "Message sent", body: pick(REPLY), authorId: owner, at: iso2(nt), delivery: ["phone", "video", "walk_in"].includes(ch) ? null : "sent", simulated: ch !== "walk_in" });
      }
      const closed = rnd() < (age > 75 ? 0.85 : 0.17) && !["admitted", "enrolled", "under_review"].includes(stage) && age > 12;
      if (closed) {
        const ct = Math.min(since + 6 * D, NOW - D);
        run("INSERT INTO stage_history(id,student_id,from_stage,to_stage,reason,by_user,at) VALUES(?,?,?,'closed',?,?,?)", uuid(), s.id, stage, pick(["Chose another institution", "Not eligible for this intake", "No reply after repeated attempts", "Deferred to next year"]), owner, iso2(ct));
        stage = "closed";
        since = ct;
      }
      if (!["enrolled", "closed", "admitted"].includes(stage) && NOW - since > 9 * D && rnd() < 0.86) since = NOW - rnd() * 6 * D;
      run("UPDATE students SET stage=?, stage_since=?, priority=? WHERE id=?", stage, iso2(since), weighted([["high", 18], ["normal", 68], ["low", 14]]), s.id);
      const sub = ["application_submitted", "under_review", "admitted", "enrolled"].includes(stage);
      for (const a of APPLICATION_ITEMS) if (sub || stage === "application_started" && rnd() < 0.55) run("UPDATE application_items SET done=1, updated_at=?, updated_by=? WHERE student_id=? AND item=?", iso2(since), owner, s.id, a.id);
      if (stage === "admitted" && age > 90) {
        stage = "enrolled";
        run("INSERT INTO stage_history(id,student_id,from_stage,to_stage,by_user,at) VALUES(?,?,'admitted','enrolled',?,?)", uuid(), s.id, owner, iso2(since + 10 * D));
        run("UPDATE students SET stage='enrolled', stage_since=? WHERE id=?", iso2(since + 10 * D), s.id);
      }
      run("UPDATE interactions SET read_at=occurred_at WHERE student_id=? AND read_at IS NULL", s.id);
      if (!["enrolled", "closed"].includes(stage)) {
        if (rnd() < 0.85) {
          const due = NOW + weighted([[-(1 + rnd() * 3) * D, 7], [-rnd() * 5 * H, 11], [rnd() * 7 * H, 18], [D * (1 + rnd() * 6), 67]]), q = 15 * 6e4, dueDay = Math.floor((due + 5.5 * H) / D) * D - 5.5 * H, day0 = Math.abs(due - NOW) < 0.75 * D ? Math.round(due / q) * q : Math.round((dueDay + (10 + rnd() * 7.5) * H) / q) * q;
          run("INSERT INTO followups(id,student_id,owner_id,type,priority,due_at,created_by,created_at) VALUES(?,?,?,?,?,?,?,?)", uuid(), s.id, owner, stage === "application_started" ? "Document reminder" : stage === "counselling_scheduled" ? "Counselling session" : pick(["Call back", "Send information"]), weighted([["high", 25], ["normal", 65], ["low", 10]]), new Date(day0).toISOString(), owner, iso2(since));
        }
        if (rnd() < 0.13) {
          const ch = pick(["whatsapp", "email", "sms"]);
          addInteraction({ studentId: s.id, channel: ch, direction: "inbound", kind: "Message received", body: pick(BACK), at: iso2(NOW - rnd() * 20 * H), simulated: true });
        }
      }
      for (let k = 0; k < (rnd() < 0.5 ? 1 : 0); k++) run("INSERT INTO followups(id,student_id,owner_id,type,due_at,status,outcome,completed_at,created_by,created_at) VALUES(?,?,?,?,?,'completed',?,?,?,?)", uuid(), s.id, owner, "Call back", iso2(t0 + 2 * D), pick(["Reached the student", "No answer", "Information sent"]), iso2(t0 + 2 * D + rnd() * 5 * H), owner, iso2(t0 + H));
      if (rnd() < 0.3) run("INSERT INTO notes(id,student_id,author_id,body,at) VALUES(?,?,?,?,?)", uuid(), s.id, owner, pick(["Prefers calls after 5 pm.", "Comparing us with two other institutions. Placement record matters most.", "Parents will join the next session.", "Has two years of work experience in retail."]), iso2(t));
      if (rnd() < 0.06) {
        const other = eligible.find((c) => c !== owner && lead2(c) === lead2(owner));
        if (other) {
          run("UPDATE students SET owner_id=? WHERE id=?", other, s.id);
          run("UPDATE followups SET owner_id=? WHERE student_id=? AND status='open'", other, s.id);
          run("INSERT INTO assignments(id,student_id,from_user,to_user,mode,reason,by_user,at) VALUES(?,?,?,?,'override','Leave cover',?,?)", uuid(), s.id, owner, other, lead2(owner), iso2(t));
        }
      }
    }
    const mine = db.prepare("SELECT * FROM students WHERE owner_id='u-ananya' AND stage='contacted' ORDER BY created_at DESC LIMIT 3").all();
    if (mine[0]) run("INSERT INTO reassign_requests(id,student_id,requested_by,reason,at) VALUES(?,?,'u-ananya','The student asked for a counsellor who has worked in finance.',?)", uuid(), mine[0].id, iso2(NOW - 5 * H));
    if (mine[1]) savePreference(who("u-ananya"), mine[1].ref, { channel: "whatsapp", purpose: "admission", status: "opted_out", source: "Student asked by phone" }, mine[1]);
    const orig = db.prepare("SELECT s.* FROM students s WHERE owner_id IN ('u-dev','u-farhan') AND stage NOT IN ('closed','enrolled') ORDER BY created_at LIMIT 2").all();
    orig.forEach((o, k) => {
      const n = o.name.split(" ");
      createLead(SYSTEM, { name: k ? `${n[1]} ${n[0]}` : `${n[0]} ${n[1]}`, phone: k ? "0000099871" : "00000" + get("SELECT phone_mask m FROM student_identity WHERE student_id=?", o.id).m.slice(-2) + "123", email: `${n[0].toLowerCase()}.new${k}@example.test`, programmeId: o.programme_id, campusId: o.campus_id, source: "whatsapp", language: o.language, message: "Hello, I had asked about admission earlier and wanted an update.", simulated: true, at: iso2(NOW - (3 + k) * H) });
    });
    const some = db.prepare("SELECT * FROM students WHERE owner_id IS NOT NULL AND stage IN ('contacted','application_started','counselling_completed') ORDER BY created_at LIMIT 5").all();
    const kinds = [["correction", "My surname is spelled wrongly on the record.", 27], ["access", "Please send me a copy of everything you hold about me.", 12], ["erasure", "I have joined another college. Please delete my details.", 6], ["opt_out", "Please stop sending me promotional messages.", 2], ["access", "What information do you have about my enquiry?", 34]];
    some.forEach((s, k) => createRequest(who("u-leela"), { studentRef: s.ref, type: kinds[k][0], detail: kinds[k][1], at: iso2(NOW - kinds[k][2] * D) }));
    run("INSERT INTO settings(key,value) VALUES('demo_student',?)", (get("SELECT id FROM students WHERE owner_id='u-ananya' AND stage='application_started' ORDER BY ref LIMIT 1") ?? get("SELECT id FROM students WHERE owner_id='u-ananya' ORDER BY ref LIMIT 1")).id);
    audit(SYSTEM, { action: "Demo data loaded", targetType: "system", target: "EduCRM", reason: "Synthetic records only" });
  });
}

// server/src/index.ts
var str = (max, min = 1) => external_exports.string().trim().min(min, min > 1 ? `Enter at least ${min} characters` : "Required").max(max, `Keep this under ${max} characters`);
var opt = (t) => external_exports.preprocess((v) => v === "" || v === null ? void 0 : v, t.optional());
var phone2 = external_exports.string().transform(normalisePhone).refine((p) => /^\d{10}$/.test(p), "Enter a 10-digit phone number");
var email = external_exports.string().trim().toLowerCase().email("Enter a valid email address").max(200);
var when = external_exports.string().datetime({ message: "Choose a date and time", offset: true }).transform((v) => new Date(v).toISOString());
var reason = str(300, 5);
var version = external_exports.number().int();
var channel = external_exports.enum(CHANNELS);
var language = external_exports.enum(LANGUAGES);
var role = external_exports.enum(["counsellor", "team_lead", "manager", "it_admin", "privacy_officer"]);
var reach = (v) => !!(v.phone || v.email);
var lead = external_exports.object({ name: str(80, 2), phone: opt(phone2), email: opt(email), programmeId: opt(str(40)), campusId: opt(str(40)), source: external_exports.enum(SOURCES), language: language.default("English"), message: opt(str(1e3)), admissionOk: external_exports.boolean().default(true), marketingOk: external_exports.boolean().default(false), acknowledged: external_exports.boolean().default(false) }).refine(reach, { message: "Enter a phone number or an email address", path: ["phone"] });
var enquiry = external_exports.object({ name: str(80, 2), phone: opt(phone2), email: opt(email), programmeId: opt(str(40)), campusId: opt(str(40)), language: language.default("English"), message: str(1e3, 5), marketingOk: external_exports.boolean().default(false), notice: external_exports.literal(true, { errorMap: () => ({ message: "Please confirm that you have read the notice" }) }), website: external_exports.string().max(200).optional() }).refine(reach, { message: "Enter a phone number or an email address", path: ["phone"] });
function known(i) {
  if (i.programmeId && !get("SELECT 1 FROM programmes WHERE id=?", i.programmeId)) throw bad("Choose a programme from the list.", { programmeId: "Not a valid choice" });
  if (i.campusId && !get("SELECT 1 FROM campuses WHERE id=?", i.campusId)) throw bad("Choose a campus from the list.", { campusId: "Not a valid choice" });
}
var routes = [];
var route = (spec, perm, fn, schema) => {
  const [method, p] = spec.split(" ");
  routes.push({ method, path: p, re: new RegExp("^" + p.replace(/:[a-z]+/g, "([\\w-]{1,64})") + "$"), perm, schema, run: fn });
};
var cookie = (v, age) => `educrm_session=${v}; HttpOnly; SameSite=Strict; Path=/api; Max-Age=${age}${config.secureCookies ? "; Secure" : ""}`;
var lookups = () => ({ programmes: all("SELECT id,code,name FROM programmes ORDER BY code"), campuses: all("SELECT id,name FROM campuses ORDER BY name"), languages: LANGUAGES, sources: SOURCES });
route("GET /api/health", "public", () => ({ ok: !!get("SELECT 1 AS x"), version: "1.0.0" }));
route("GET /api/public/options", "public", () => ({ ...lookups(), noticeVersion: NOTICE_VERSION, privacyDays: settings().privacyDays, demo: config.demo }));
route("POST /api/public/enquiry", "public", (r) => {
  if (r.body.website) return { received: true };
  known(r.body);
  return publicEnquiry(r.ip, r.body, false);
}, enquiry);
route("POST /api/public/chat", "public", (r) => {
  if (r.body.website) return { received: true, token: token() };
  known(r.body);
  return publicEnquiry(r.ip, r.body, true);
}, enquiry);
route("POST /api/public/chat/messages", "public", (r) => chatSend(String(r.headers["x-chat-token"] ?? ""), r.body.body), external_exports.object({ body: str(1e3) }));
route("GET /api/public/chat/messages", "public", (r) => chatRead(String(r.headers["x-chat-token"] ?? "")));
if (config.demo) route("GET /api/demo", "public", (r) => {
  requireOffice(r.ip);
  if (limited("demo:" + r.ip, 60, 6e4)) throw new HttpError(429, "slow_down", "Too many requests.");
  return { password: demoPassword(), student: demoStudentName(), accounts: DEMO_USERS.filter((u) => u[3]).map(([, name, role2, blurb]) => ({ name, role: role2, blurb, email: name.toLowerCase().replace(" ", ".") + "@northfield.test" })) };
});
if (config.demo) route("POST /api/demo/student", "public", (r) => openStudentAccount(r.ip));
if (config.demo) route("GET /api/demo/student", "public", (r) => studentView(String(r.headers["x-chat-token"] ?? "")));
if (config.demo) route("POST /api/demo/registration-code", "public", (r) => {
  requireOffice(r.ip);
  if (limited("democode:" + r.ip, 20, 6e5)) throw new HttpError(429, "slow_down", "Too many requests.");
  return createEnrolCode({ ...SYSTEM, ip: r.ip }, "Demo browser");
});
route("POST /api/devices/register", "public", (r) => {
  requireOffice(r.ip);
  return enrolDevice(r.ip, r.body.code, r.body.name, r.body.publicKey);
}, external_exports.object({ code: str(20), name: str(60, 2), publicKey: external_exports.object({ kty: external_exports.string(), crv: external_exports.string(), x: external_exports.string().max(60), y: external_exports.string().max(60) }) }));
route("POST /api/auth/challenge", "public", (r) => {
  requireOffice(r.ip);
  if (limited("chal:" + r.ip, 60, 6e4)) throw new HttpError(429, "slow_down", "Too many requests.");
  return challenge(r.body.deviceId);
}, external_exports.object({ deviceId: str(64) }));
route("POST /api/auth/login", "public", (r) => {
  requireOffice(r.ip);
  const s = login(r.ip, r.body);
  r.res.setHeader("Set-Cookie", cookie(s.sid, config.sessionHours * 3600));
  return { ok: true };
}, external_exports.object({ email: str(200), password: external_exports.string().min(1).max(200), deviceId: str(64), nonce: str(100), signature: str(200), code: opt(external_exports.string().regex(/^\d{6}$/, "Enter six digits")) }));
route("POST /api/auth/logout", "signed-in", (r) => {
  logout(r.ctx, r.sid);
  r.res.setHeader("Set-Cookie", cookie("", 0));
  return { ok: true };
});
route("GET /api/me", "signed-in", (r) => ({
  user: r.ctx.user,
  team: get("SELECT name FROM teams WHERE id=?", r.ctx.user.team_id)?.name ?? null,
  permissions: permissionsFor(r.ctx.user),
  csrf: get("SELECT csrf FROM sessions WHERE id_hash=?", sha256(r.sid)).csrf,
  demo: config.demo,
  idleMinutes: config.idleMinutes,
  lookups: { ...lookups(), stages: STAGES, followupTypes: FOLLOWUP_TYPES, outcomes: OUTCOMES, counsellors: can(r.ctx.user, "leads.assign") ? all("SELECT id,name FROM users WHERE role='counsellor' AND active=1 AND team_id=? ORDER BY name", r.ctx.user.team_id) : [] }
}));
route("GET /api/badges", "signed-in", (r) => {
  const s = scope(r.ctx.user);
  if (s.sql === "0") return { privacy: can(r.ctx.user, "privacy.manage") ? get("SELECT COUNT(*) n FROM privacy_requests WHERE status IN ('received','in_review')").n : 0 };
  const n = (sql, ...p) => get(sql, ...s.params, ...p).n;
  return { inbox: n(`SELECT COUNT(DISTINCT s.id) n FROM students s JOIN interactions i ON i.student_id=s.id WHERE ${s.sql} AND i.read_at IS NULL`), followups: n(`SELECT COUNT(*) n FROM followups f JOIN students s ON s.id=f.student_id WHERE ${s.sql} AND f.status='open' AND f.due_at < ?`, now()), leads: can(r.ctx.user, "leads.assign") ? n(`SELECT COUNT(*) n FROM students s WHERE ${s.sql} AND s.owner_id IS NULL AND s.stage NOT IN ('enrolled','closed')`) : 0 };
});
route("POST /api/me/password", "signed-in", (r) => changePassword(r.ctx, r.body.current, r.body.next, r.sid), external_exports.object({ current: external_exports.string().max(200), next: external_exports.string().min(12, "Use at least 12 characters").max(200) }));
route("POST /api/me/totp", "signed-in", (r) => {
  if (config.demo) throw forbidden("Two-step sign-in is off for the shared demo accounts, so that nobody is locked out.");
  return totpStart(r.ctx);
});
route("POST /api/me/totp/confirm", "signed-in", (r) => totpConfirm(r.ctx, r.body.code), external_exports.object({ code: external_exports.string().regex(/^\d{6}$/, "Enter six digits") }));
route("GET /api/dashboard", "signed-in", (r) => dashboard(r.ctx));
route("GET /api/students", "students.read", (r) => listStudents(r.ctx, r.q));
route("POST /api/students/check", "students.write", (r) => ({ matches: previewDuplicates(r.ctx, r.body) }), external_exports.object({ name: str(80, 2), phone: opt(phone2), email: opt(email), programmeId: opt(str(40)) }));
route("POST /api/students", "students.write", (r) => {
  known(r.body);
  const matches = previewDuplicates(r.ctx, r.body);
  if (matches.length && !r.body.acknowledged) throw new HttpError(409, "possible_duplicate", "This may already be on record.", void 0, { matches });
  const s = tx(() => {
    const x = createLead(r.ctx, r.body);
    if (r.ctx.user.role === "counsellor") {
      run("UPDATE students SET owner_id=? WHERE id=?", r.ctx.user.id, x.id);
      run("INSERT INTO assignments(id,student_id,to_user,mode,reason,by_user,at) VALUES(?,?,?,'self','Captured by this counsellor',?,?)", uuid(), x.id, r.ctx.user.id, r.ctx.user.id, now());
    }
    return x;
  });
  return { ref: s.ref, flagged: matches.length };
}, lead);
route("GET /api/students/:ref", "students.read", (r) => student360(r.ctx, r.p[0]));
route("PATCH /api/students/:ref", "students.write", (r) => {
  known(r.body);
  return updateStudent(r.ctx, r.p[0], r.body);
}, external_exports.object({ version, name: opt(str(80, 2)), programmeId: opt(str(40)), campusId: opt(str(40)), language: language.optional(), priority: external_exports.enum(["high", "normal", "low"]).optional() }));
route("POST /api/students/:ref/reveal", "contact.reveal", (r) => revealContact(r.ctx, r.p[0], r.body.field, r.body.purpose), external_exports.object({ field: external_exports.enum(["phone", "email"]), purpose: reason }));
route("POST /api/students/:ref/stage", "students.write", (r) => moveStage(r.ctx, r.p[0], r.body), external_exports.object({ to: str(40), version, reason: opt(reason), scheduledAt: opt(when) }));
route("POST /api/students/:ref/notes", "students.write", (r) => addNote(r.ctx, r.p[0], r.body.body), external_exports.object({ body: str(2e3) }));
route("POST /api/students/:ref/application", "students.write", (r) => setApplicationItem(r.ctx, r.p[0], r.body.item, r.body.done), external_exports.object({ item: external_exports.enum(APPLICATION_ITEMS.map((a) => a.id)), done: external_exports.boolean() }));
route("POST /api/students/:ref/preferences", "students.write", (r) => savePreference(r.ctx, r.p[0], r.body), external_exports.object({ channel, purpose: external_exports.enum(["admission", "marketing"]), status: external_exports.enum(["allowed", "opted_out"]), source: str(200, 5) }));
route("POST /api/students/:ref/messages", "students.write", (r) => sendMessage(r.ctx, r.p[0], r.body), external_exports.object({ channel: external_exports.enum(["whatsapp", "sms", "email", "chat"]), purpose: external_exports.enum(["admission", "marketing"]), body: str(1e3) }));
route("POST /api/students/:ref/interactions", "students.write", (r) => logInteraction(r.ctx, r.p[0], r.body), external_exports.object({ channel: external_exports.enum(["phone", "walk_in", "video"]), direction: external_exports.enum(["inbound", "outbound"]), body: str(1e3, 5), minutes: opt(external_exports.number().int().min(1).max(600)) }));
route("POST /api/students/:ref/reassign-request", "students.write", (r) => requestReassign(r.ctx, r.p[0], r.body.reason), external_exports.object({ reason }));
route("POST /api/students/:ref/read", "students.write", (r) => readThread(r.ctx, r.p[0]));
route("GET /api/inbox", "students.read", (r) => inbox(r.ctx, r.q));
route("GET /api/pipeline", "students.read", (r) => ({ stages: board(r.ctx, r.q), stalledDays: settings().stalledDays }));
route("GET /api/followups", "students.read", (r) => listFollowups(r.ctx, r.q));
route("POST /api/followups", "students.write", (r) => createFollowup(r.ctx, r.body), external_exports.object({ ref: str(20), type: external_exports.enum(FOLLOWUP_TYPES), priority: external_exports.enum(["high", "normal", "low"]), dueAt: when, note: opt(str(500)) }));
route("POST /api/followups/:id", "students.write", (r) => changeFollowup(r.ctx, r.p[0], r.body), external_exports.object({ action: external_exports.enum(["complete", "reschedule"]), outcome: opt(external_exports.enum(OUTCOMES)), dueAt: opt(when), note: opt(str(500)) }));
route("GET /api/allocation", "leads.assign", (r) => ({ ...overview(r.ctx), duplicates: listDuplicates(r.ctx), unmatched: unmatched(r.ctx) }));
route("GET /api/allocation/:ref", "leads.assign", (r) => explain(r.ctx, r.p[0]));
route("POST /api/allocation/assign-all", "leads.assign", (r) => assignAll(r.ctx));
route("POST /api/allocation/:ref", "leads.assign", (r) => assign(r.ctx, r.p[0], r.body), external_exports.object({ toUserId: str(64), version, reason: opt(reason) }));
route("POST /api/reassign-requests/:id/decline", "leads.assign", (r) => declineReassign(r.ctx, r.p[0], r.body.reason), external_exports.object({ reason }));
route("POST /api/team/:id/availability", "leads.assign", (r) => setAvailability(r.ctx, r.p[0], r.body.available), external_exports.object({ available: external_exports.boolean() }));
route("POST /api/duplicates/:id", "duplicates.review", (r) => resolveDuplicate(r.ctx, r.p[0], r.body.decision, r.body.reason), external_exports.object({ decision: external_exports.enum(["merge", "distinct"]), reason }));
route("POST /api/unmatched/:id", "duplicates.review", (r) => linkEvent(r.ctx, r.p[0], r.body.ref), external_exports.object({ ref: str(20) }));
route("GET /api/analytics", "analytics.read", (r) => analytics(r.ctx, [30, 60, 90].includes(Number(r.q.days)) ? Number(r.q.days) : 90));
route("GET /api/settings", "analytics.read", () => {
  const { officeCidrs, ...s } = settings();
  return s;
});
route("PUT /api/settings", "settings.write", (r) => {
  if (r.body.hours.start >= r.body.hours.end) throw bad("Closing time must be after opening time.", { end: "Must be after opening time" });
  saveSettings({ ...settings(), ...r.body });
  audit(r.ctx, { action: "Service targets changed", targetType: "settings", target: "Operating hours and targets", reason: r.body.firstResponseMinutes + " min first response" });
  return { ok: true };
}, external_exports.object({ hours: external_exports.object({ days: external_exports.array(external_exports.number().int().min(0).max(6)).min(1, "Choose at least one day"), start: external_exports.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/), end: external_exports.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/), holidays: external_exports.array(external_exports.string().date("Use valid dates")).max(60) }), firstResponseMinutes: external_exports.number().int().min(5).max(2880), stalledDays: external_exports.number().int().min(1).max(90), privacyDays: external_exports.number().int().min(1).max(90, "Rule 14(3) sets a limit of 90 days") }));
route("GET /api/privacy", "privacy.manage", (r) => listRequests(r.q));
route("GET /api/privacy/:ref", "privacy.manage", (r) => readRequest(r.ctx, r.p[0]));
var newRequest = external_exports.object({ studentRef: str(20), type: external_exports.enum(["access", "correction", "erasure", "opt_out"]), detail: str(1e3, 5) });
route("POST /api/privacy", "privacy.manage", (r) => createRequest(r.ctx, r.body), newRequest);
route("POST /api/students/:ref/privacy-request", "students.write", (r) => createRequest(r.ctx, { ...r.body, studentRef: r.p[0] }), newRequest.omit({ studentRef: true }));
route("POST /api/privacy/:ref", "privacy.manage", (r) => advanceRequest(r.ctx, r.p[0], r.body), external_exports.object({ action: external_exports.enum(["take", "verify", "complete", "decline"]), version, resolution: opt(str(500, 5)), correction: external_exports.object({ field: external_exports.enum(["name", "phone", "email"]), value: str(200) }).optional() }));
var auditPage = (q) => {
  const w = ["1"], p = [];
  if (q.q) {
    const v = `%${q.q.replace(/[\\%_]/g, "\\$&")}%`;
    w.push("(actor LIKE ? ESCAPE '\\' OR action LIKE ? ESCAPE '\\' OR target LIKE ? ESCAPE '\\' OR reason LIKE ? ESCAPE '\\')");
    p.push(v, v, v, v);
  }
  if (q.result) {
    w.push("result=?");
    p.push(q.result);
  }
  if (q.action) {
    w.push("action=?");
    p.push(q.action);
  }
  const size = 25, total = get(`SELECT COUNT(*) n FROM audit_events WHERE ${w.join(" AND ")}`, ...p).n, pages = Math.max(1, Math.ceil(total / size)), page = Math.min(pages, Math.max(1, Number(q.page) || 1));
  return { items: all(`SELECT e.seq,e.at,e.actor,e.role,e.action,e.target,e.result,e.reason,e.ip,d.name AS device FROM audit_events e LEFT JOIN devices d ON d.id=e.device_id WHERE ${w.join(" AND ")} ORDER BY e.seq DESC LIMIT ? OFFSET ?`, ...p, size, (page - 1) * size), total, page, pages, actions: all("SELECT DISTINCT action FROM audit_events ORDER BY action").map((a) => a.action) };
};
route("GET /api/audit", "audit.read", (r) => auditPage(r.q));
route("POST /api/audit/verify", "audit.read", (r) => {
  const v = verifyAudit();
  audit(r.ctx, { action: "Audit trail verified", targetType: "system", target: "Audit trail", result: v.ok ? "allowed" : "alert", reason: v.ok ? `${v.checked} events intact` : `Broken at event ${v.brokenAt}` });
  return v;
});
route("GET /api/security", "security.read", (r) => ({
  ...listAccess(),
  gateway: health(),
  ip: r.ctx.ip,
  deviceId: r.ctx.deviceId,
  officeCidrs: settings().officeCidrs,
  networkOpen: networkIsOpen(),
  demo: config.demo,
  https: config.secureCookies,
  limits: { reveal: config.revealPerHour, profiles: config.profilesPerHour, page: config.pageMax, idle: config.idleMinutes, session: config.sessionHours },
  events: all("SELECT at,actor,action,target,result,reason,ip FROM audit_events WHERE result<>'allowed' ORDER BY seq DESC LIMIT 12"),
  permissions
}));
route("POST /api/security/check", "security.read", (r) => {
  const ip = normaliseIp(r.body.ip);
  let ok = false;
  try {
    ok = onOfficeNetwork(ip);
  } catch {
  }
  const device = r.body.deviceId ? get("SELECT status FROM devices WHERE id=?", r.body.deviceId)?.status === "active" : false;
  return { network: ok, device, allowed: ok && device };
}, external_exports.object({ ip: external_exports.string().trim().max(60), deviceId: opt(str(64)) }));
route("PUT /api/security/network", "security.manage", (r) => {
  const list = r.body.cidrs;
  try {
    parseCidrs(list);
  } catch (e) {
    throw bad(e.message, { cidrs: e.message });
  }
  if (!onOfficeNetwork(r.ctx.ip, list)) throw bad(`This change would lock you out: your address ${r.ctx.ip} is not in the new list.`, { cidrs: "Must include your own address" });
  const before = settings();
  saveSettings({ ...before, officeCidrs: list });
  audit(r.ctx, { action: "Office network rule changed", targetType: "settings", target: "Office network", reason: `${before.officeCidrs.join(", ")} to ${list.join(", ")}. ${r.body.reason}` });
  return { ok: true };
}, external_exports.object({ cidrs: external_exports.array(external_exports.string().trim().max(60)).min(1).max(50), reason }));
route("POST /api/security/registration-code", "security.manage", (r) => createEnrolCode(r.ctx, r.body.label), external_exports.object({ label: str(60, 2) }));
route("POST /api/security/devices/:id/revoke", "security.manage", (r) => revokeDevice(r.ctx, r.p[0], r.body.reason), external_exports.object({ reason }));
route("POST /api/security/users", "security.manage", (r) => createUser(r.ctx, r.body), external_exports.object({ name: str(80, 2), email, role, teamId: opt(str(40)).transform((v) => v ?? null) }));
route("PATCH /api/security/users/:id", "security.manage", (r) => updateUser(r.ctx, r.p[0], r.body), external_exports.object({ role: role.optional(), active: external_exports.boolean().optional(), unlock: external_exports.boolean().optional(), signOut: external_exports.boolean().optional(), reason }));
if (config.demo) route("POST /api/simulate", "gateway.simulate", (r) => {
  if (!can(r.ctx.user, "students.read") && r.body.ref) throw forbidden();
  return simulate(r.ctx, r.body);
}, external_exports.object({ channel: external_exports.enum(["whatsapp", "phone", "sms", "email", "video"]), ref: opt(str(20)), body: str(500, 3), test: opt(external_exports.enum(["replay", "forged"])) }));
var here = path3.dirname(fileURLToPath(import.meta.url));
var webRoot = path3.join(here, "web");
var TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".woff": "font/woff", ".txt": "text/plain; charset=utf-8" };
var CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'";
function clientIp(req) {
  const direct = normaliseIp(req.socket.remoteAddress ?? "");
  const fwd = config.trustProxy ? String(req.headers["x-forwarded-for"] ?? "").split(",").at(-1).trim() : "";
  return fwd ? normaliseIp(fwd) : direct;
}
async function readBody(req) {
  const chunks = [];
  let n = 0;
  for await (const c of req) {
    n += c.length;
    if (n > 256 * 1024) throw new HttpError(413, "too_large", "The request is too large.");
    chunks.push(c);
  }
  return Buffer.concat(chunks).toString("utf8");
}
function sameOrigin(req) {
  const o = req.headers.origin;
  if (!o) return true;
  if (config.publicOrigin) return o === config.publicOrigin;
  try {
    return new URL(o).host === req.headers.host;
  } catch {
    return false;
  }
}
var send = (res, status, body) => {
  if (res.headersSent) return;
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(body));
};
var log = (o) => {
  if (process.env.LOG !== "off") process.stdout.write(JSON.stringify({ at: now(), ...o }) + "\n");
};
async function handle(req, res) {
  const requestId = uuid(), started = Date.now(), url = new URL(req.url ?? "/", "http://x"), ip = clientIp(req);
  for (const [k, v] of Object.entries({ "Content-Security-Policy": CSP, "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", "Permissions-Policy": "camera=(), microphone=(), geolocation=(), display-capture=()", "Cross-Origin-Opener-Policy": "same-origin", "Cross-Origin-Resource-Policy": "same-origin", "X-Request-Id": requestId, ...config.secureCookies ? { "Strict-Transport-Security": "max-age=31536000" } : {} })) res.setHeader(k, v);
  let routeName = "static", who = "";
  try {
    if (!url.pathname.startsWith("/api/")) return serveStatic(req, res, url.pathname);
    const hook = /^\/api\/gateway\/([a-z_]+)$/.exec(url.pathname);
    if (hook) {
      routeName = "/api/gateway/:channel";
      if (limited("hook:" + ip, 600, 6e4)) throw new HttpError(429, "slow_down", "Too many requests.");
      if (req.method === "GET" && hook[1] === "whatsapp" && process.env.WHATSAPP_VERIFY_TOKEN && url.searchParams.get("hub.mode") === "subscribe" && safeEqual(url.searchParams.get("hub.verify_token") ?? "", process.env.WHATSAPP_VERIFY_TOKEN)) {
        res.writeHead(200, { "Content-Type": "text/plain" });
        return void res.end((url.searchParams.get("hub.challenge") ?? "").replace(/\W/g, ""));
      }
      if (req.method !== "POST") throw new HttpError(405, "method", "Use POST.");
      return send(res, 200, receive(hook[1], req.headers, await readBody(req), ip));
    }
    const here_ = routes.filter((r2) => r2.re.test(url.pathname)), r = here_.find((x) => x.method === req.method);
    if (!r) throw here_.length ? new HttpError(405, "method", "That method is not supported here.") : new HttpError(404, "not_found", "There is nothing at this address.");
    routeName = r.path;
    if (req.method !== "GET" && !sameOrigin(req)) throw new HttpError(403, "cross_site", "This request came from another site.");
    let ctx = { ...SYSTEM, ip, requestId }, sid = "";
    if (r.perm !== "public") {
      sid = /(?:^|;\s*)educrm_session=([\w-]+)/.exec(req.headers.cookie ?? "")?.[1] ?? "";
      const a = authenticate(sid, ip, requestId);
      ctx = a.ctx;
      who = ctx.user.id;
      if (req.method !== "GET" && !safeEqual(String(req.headers["x-csrf-token"] ?? ""), a.csrf)) throw new HttpError(403, "csrf", "Your session could not be confirmed. Reload the page.");
      if (limited("api:" + who, 600, 6e4)) throw new HttpError(429, "slow_down", "Too many requests. Wait a moment.");
      if (r.perm !== "signed-in") require_(ctx, r.perm);
    }
    let body;
    if (req.method !== "GET") {
      const raw = await readBody(req);
      if (raw && !String(req.headers["content-type"]).startsWith("application/json")) throw new HttpError(415, "media_type", "Send JSON.");
      try {
        body = raw ? JSON.parse(raw) : {};
      } catch {
        throw bad("The request is not valid JSON.");
      }
      if (r.schema) body = r.schema.parse(body);
    }
    const key = req.method === "POST" && who && req.headers["idempotency-key"] ? sha256(who + "|" + url.pathname + "|" + String(req.headers["idempotency-key"]).slice(0, 100)) : "";
    const q = Object.fromEntries([...url.searchParams].map(([k, v]) => [k, v.slice(0, 100)]));
    const go = () => r.run({ ctx, body, q, p: r.re.exec(url.pathname).slice(1), sid, ip, res, headers: req.headers });
    if (!key) return send(res, 200, go());
    const prior = get("SELECT response FROM idempotency WHERE key=?", key);
    if (prior) return send(res, 200, JSON.parse(prior.response));
    const out = go();
    run("INSERT OR IGNORE INTO idempotency(key,response,at) VALUES(?,?,?)", key, JSON.stringify(out), now());
    send(res, 200, out);
  } catch (e) {
    if (e instanceof ZodError) return send(res, 422, { code: "invalid", message: "Check the highlighted fields.", fields: Object.fromEntries(e.issues.map((i) => [i.path.join(".") || "form", i.message === "Required" ? "This field is required" : i.message])), requestId });
    if (e instanceof HttpError) return send(res, e.status, { code: e.code, message: e.message, fields: e.fields, ...e.extra, requestId });
    log({ level: "error", requestId, route: routeName, error: e.stack });
    send(res, 500, { code: "server_error", message: "Something went wrong on the server. Nothing was saved. Quote this code if you report it: " + requestId.slice(0, 8), requestId });
  } finally {
    if (routeName !== "static") log({ level: "info", requestId, method: req.method, route: routeName, status: res.statusCode, ms: Date.now() - started, user: who || void 0 });
  }
}
function serveStatic(req, res, p) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405);
    return void res.end();
  }
  let f = path3.normalize(path3.join(webRoot, p));
  const isFile = f.startsWith(webRoot + path3.sep) && fs3.existsSync(f) && fs3.statSync(f).isFile();
  if (!isFile) {
    if (path3.extname(p)) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      return void res.end("Not found");
    }
    f = path3.join(webRoot, /^\/enquire\/?$/.test(p) ? "enquire.html" : "index.html");
  }
  const ext = path3.extname(f);
  res.writeHead(200, { "Content-Type": TYPES[ext] ?? "application/octet-stream", "Cache-Control": ext === ".woff" ? "public, max-age=604800" : "no-cache" });
  if (req.method === "HEAD") return void res.end();
  fs3.createReadStream(f).pipe(res);
}
if (freshDatabase) {
  try {
    config.demo ? seedDemo() : seedAdmin();
  } catch (e) {
    db.close();
    fs3.rmSync(path3.join(config.dataDir, "educrm.db"), { force: true });
    console.error(e.message);
    process.exit(1);
  }
} else if (!get("SELECT 1 FROM users LIMIT 1")) {
  console.error("The database is empty. Delete the data folder and start again.");
  process.exit(1);
}
setInterval(() => {
  try {
    retryDue();
    flushOutbox();
    run("DELETE FROM idempotency WHERE at < ?", new Date(Date.now() - 864e5).toISOString());
  } catch (e) {
    log({ level: "error", route: "worker", error: String(e) });
  }
}, 1500).unref();
var server = config.tlsCert && config.tlsKey ? https.createServer({ cert: fs3.readFileSync(config.tlsCert), key: fs3.readFileSync(config.tlsKey) }, handle) : http.createServer(handle);
server.requestTimeout = 2e4;
server.on("error", (e) => {
  console.error(e.code === "EADDRINUSE" ? `Port ${config.port} is already in use. Set PORT to another number and try again.` : e.message);
  process.exit(1);
});
server.listen(config.port, config.host, () => {
  console.log(`
EduCRM is running at ${config.tlsCert ? "https" : "http"}://localhost:${config.port}`);
  console.log(`Public enquiry page: /enquire`);
  if (config.demo) console.log("Demo mode: synthetic data, simulated providers. Demo accounts are listed on the sign-in page.\n");
});
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => {
  server.close(() => {
    db.close();
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 1500).unref();
});
export {
  routes
};
