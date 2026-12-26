// Generated from fontes/tradutores/python/Python3.g4 by ANTLR 4.13.2


import { 
	ATN, 
	ATNDeserializer, 
	FailedPredicateException, 
	NoViableAltException, 
	Parser, 
	ParserRuleContext,
	ParserATNSimulator,
	RecognitionException,
	RuleContext,
	TerminalNode, 
	Token, 
	TokenStream, 
	Vocabulary, 
	VocabularyImpl 
} from "@designliquido/antlr4ts";

import { Python3Listener } from "./Python3Listener.js";
import { Python3Visitor } from "./Python3Visitor.js";

/* eslint-disable no-useless-escape */
export class Python3Parser extends Parser {
	public static readonly STRING = 1;
	public static readonly NUMBER = 2;
	public static readonly INTEGER = 3;
	public static readonly DEF = 4;
	public static readonly RETURN = 5;
	public static readonly RAISE = 6;
	public static readonly FROM = 7;
	public static readonly IMPORT = 8;
	public static readonly AS = 9;
	public static readonly GLOBAL = 10;
	public static readonly NONLOCAL = 11;
	public static readonly ASSERT = 12;
	public static readonly IF = 13;
	public static readonly ELIF = 14;
	public static readonly ELSE = 15;
	public static readonly WHILE = 16;
	public static readonly FOR = 17;
	public static readonly IN = 18;
	public static readonly TRY = 19;
	public static readonly FINALLY = 20;
	public static readonly WITH = 21;
	public static readonly EXCEPT = 22;
	public static readonly LAMBDA = 23;
	public static readonly OR = 24;
	public static readonly AND = 25;
	public static readonly NOT = 26;
	public static readonly IS = 27;
	public static readonly NONE = 28;
	public static readonly TRUE = 29;
	public static readonly FALSE = 30;
	public static readonly CLASS = 31;
	public static readonly YIELD = 32;
	public static readonly DEL = 33;
	public static readonly PASS = 34;
	public static readonly CONTINUE = 35;
	public static readonly BREAK = 36;
	public static readonly ASYNC = 37;
	public static readonly AWAIT = 38;
	public static readonly NEWLINE = 39;
	public static readonly NAME = 40;
	public static readonly STRING_LITERAL = 41;
	public static readonly BYTES_LITERAL = 42;
	public static readonly DECIMAL_INTEGER = 43;
	public static readonly OCT_INTEGER = 44;
	public static readonly HEX_INTEGER = 45;
	public static readonly BIN_INTEGER = 46;
	public static readonly FLOAT_NUMBER = 47;
	public static readonly IMAG_NUMBER = 48;
	public static readonly DOT = 49;
	public static readonly ELLIPSIS = 50;
	public static readonly STAR = 51;
	public static readonly OPEN_PAREN = 52;
	public static readonly CLOSE_PAREN = 53;
	public static readonly COMMA = 54;
	public static readonly COLON = 55;
	public static readonly SEMI_COLON = 56;
	public static readonly POWER = 57;
	public static readonly ASSIGN = 58;
	public static readonly OPEN_BRACK = 59;
	public static readonly CLOSE_BRACK = 60;
	public static readonly OR_OP = 61;
	public static readonly XOR = 62;
	public static readonly AND_OP = 63;
	public static readonly LEFT_SHIFT = 64;
	public static readonly RIGHT_SHIFT = 65;
	public static readonly ADD = 66;
	public static readonly MINUS = 67;
	public static readonly DIV = 68;
	public static readonly MOD = 69;
	public static readonly IDIV = 70;
	public static readonly NOT_OP = 71;
	public static readonly OPEN_BRACE = 72;
	public static readonly CLOSE_BRACE = 73;
	public static readonly LESS_THAN = 74;
	public static readonly GREATER_THAN = 75;
	public static readonly EQUALS = 76;
	public static readonly GT_EQ = 77;
	public static readonly LT_EQ = 78;
	public static readonly NOT_EQ_1 = 79;
	public static readonly NOT_EQ_2 = 80;
	public static readonly AT = 81;
	public static readonly ARROW = 82;
	public static readonly ADD_ASSIGN = 83;
	public static readonly SUB_ASSIGN = 84;
	public static readonly MULT_ASSIGN = 85;
	public static readonly AT_ASSIGN = 86;
	public static readonly DIV_ASSIGN = 87;
	public static readonly MOD_ASSIGN = 88;
	public static readonly AND_ASSIGN = 89;
	public static readonly OR_ASSIGN = 90;
	public static readonly XOR_ASSIGN = 91;
	public static readonly LEFT_SHIFT_ASSIGN = 92;
	public static readonly RIGHT_SHIFT_ASSIGN = 93;
	public static readonly POWER_ASSIGN = 94;
	public static readonly IDIV_ASSIGN = 95;
	public static readonly SKIP_ = 96;
	public static readonly UNKNOWN_CHAR = 97;
	public static readonly INDENT = 98;
	public static readonly DEDENT = 99;
	public static readonly RULE_single_input = 0;
	public static readonly RULE_file_input = 1;
	public static readonly RULE_eval_input = 2;
	public static readonly RULE_decorator = 3;
	public static readonly RULE_decorators = 4;
	public static readonly RULE_decorated = 5;
	public static readonly RULE_async_funcdef = 6;
	public static readonly RULE_funcdef = 7;
	public static readonly RULE_parameters = 8;
	public static readonly RULE_typedargslist = 9;
	public static readonly RULE_tfpdef = 10;
	public static readonly RULE_varargslist = 11;
	public static readonly RULE_vfpdef = 12;
	public static readonly RULE_stmt = 13;
	public static readonly RULE_simple_stmt = 14;
	public static readonly RULE_small_stmt = 15;
	public static readonly RULE_expr_stmt = 16;
	public static readonly RULE_simple_assign = 17;
	public static readonly RULE_annassign = 18;
	public static readonly RULE_testlist_star_expr = 19;
	public static readonly RULE_augassign = 20;
	public static readonly RULE_del_stmt = 21;
	public static readonly RULE_pass_stmt = 22;
	public static readonly RULE_flow_stmt = 23;
	public static readonly RULE_break_stmt = 24;
	public static readonly RULE_continue_stmt = 25;
	public static readonly RULE_return_stmt = 26;
	public static readonly RULE_yield_stmt = 27;
	public static readonly RULE_raise_stmt = 28;
	public static readonly RULE_import_stmt = 29;
	public static readonly RULE_import_name = 30;
	public static readonly RULE_import_from = 31;
	public static readonly RULE_import_as_name = 32;
	public static readonly RULE_dotted_as_name = 33;
	public static readonly RULE_import_as_names = 34;
	public static readonly RULE_dotted_as_names = 35;
	public static readonly RULE_dotted_name = 36;
	public static readonly RULE_global_stmt = 37;
	public static readonly RULE_nonlocal_stmt = 38;
	public static readonly RULE_assert_stmt = 39;
	public static readonly RULE_compound_stmt = 40;
	public static readonly RULE_async_stmt = 41;
	public static readonly RULE_if_stmt = 42;
	public static readonly RULE_while_stmt = 43;
	public static readonly RULE_for_stmt = 44;
	public static readonly RULE_try_stmt = 45;
	public static readonly RULE_with_stmt = 46;
	public static readonly RULE_with_item = 47;
	public static readonly RULE_except_clause = 48;
	public static readonly RULE_suite = 49;
	public static readonly RULE_test = 50;
	public static readonly RULE_test_nocond = 51;
	public static readonly RULE_lambdef = 52;
	public static readonly RULE_lambdef_nocond = 53;
	public static readonly RULE_or_test = 54;
	public static readonly RULE_and_test = 55;
	public static readonly RULE_not_test = 56;
	public static readonly RULE_comparison = 57;
	public static readonly RULE_comp_op = 58;
	public static readonly RULE_star_expr = 59;
	public static readonly RULE_expr = 60;
	public static readonly RULE_xor_expr = 61;
	public static readonly RULE_and_expr = 62;
	public static readonly RULE_shift_expr = 63;
	public static readonly RULE_arith_expr = 64;
	public static readonly RULE_term = 65;
	public static readonly RULE_factor = 66;
	public static readonly RULE_power = 67;
	public static readonly RULE_atom_expr = 68;
	public static readonly RULE_atom = 69;
	public static readonly RULE_testlist_comp = 70;
	public static readonly RULE_trailer = 71;
	public static readonly RULE_subscriptlist = 72;
	public static readonly RULE_subscript = 73;
	public static readonly RULE_sliceop = 74;
	public static readonly RULE_exprlist = 75;
	public static readonly RULE_testlist = 76;
	public static readonly RULE_dictorsetmaker = 77;
	public static readonly RULE_classdef = 78;
	public static readonly RULE_arglist = 79;
	public static readonly RULE_argument = 80;
	public static readonly RULE_comp_iter = 81;
	public static readonly RULE_comp_for = 82;
	public static readonly RULE_comp_if = 83;
	public static readonly RULE_encoding_decl = 84;
	public static readonly RULE_yield_expr = 85;
	public static readonly RULE_yield_arg = 86;
	// tslint:disable:no-trailing-whitespace
	public static readonly ruleNames: string[] = [
		"single_input", "file_input", "eval_input", "decorator", "decorators", 
		"decorated", "async_funcdef", "funcdef", "parameters", "typedargslist", 
		"tfpdef", "varargslist", "vfpdef", "stmt", "simple_stmt", "small_stmt", 
		"expr_stmt", "simple_assign", "annassign", "testlist_star_expr", "augassign", 
		"del_stmt", "pass_stmt", "flow_stmt", "break_stmt", "continue_stmt", "return_stmt", 
		"yield_stmt", "raise_stmt", "import_stmt", "import_name", "import_from", 
		"import_as_name", "dotted_as_name", "import_as_names", "dotted_as_names", 
		"dotted_name", "global_stmt", "nonlocal_stmt", "assert_stmt", "compound_stmt", 
		"async_stmt", "if_stmt", "while_stmt", "for_stmt", "try_stmt", "with_stmt", 
		"with_item", "except_clause", "suite", "test", "test_nocond", "lambdef", 
		"lambdef_nocond", "or_test", "and_test", "not_test", "comparison", "comp_op", 
		"star_expr", "expr", "xor_expr", "and_expr", "shift_expr", "arith_expr", 
		"term", "factor", "power", "atom_expr", "atom", "testlist_comp", "trailer", 
		"subscriptlist", "subscript", "sliceop", "exprlist", "testlist", "dictorsetmaker", 
		"classdef", "arglist", "argument", "comp_iter", "comp_for", "comp_if", 
		"encoding_decl", "yield_expr", "yield_arg",
	];

	private static readonly _LITERAL_NAMES: (string|undefined)[] = [
		undefined, undefined, undefined, undefined, "'def'", "'return'", "'raise'", 
		"'from'", "'import'", "'as'", "'global'", "'nonlocal'", "'assert'", "'if'", 
		"'elif'", "'else'", "'while'", "'for'", "'in'", "'try'", "'finally'", 
		"'with'", "'except'", "'lambda'", "'or'", "'and'", "'not'", "'is'", "'None'", 
		"'True'", "'False'", "'class'", "'yield'", "'del'", "'pass'", "'continue'", 
		"'break'", "'async'", "'await'", undefined, undefined, undefined, undefined, 
		undefined, undefined, undefined, undefined, undefined, undefined, "'.'", 
		"'...'", "'*'", "'('", "')'", "','", "':'", "';'", "'**'", "'='", "'['", 
		"']'", "'|'", "'^'", "'&'", "'<<'", "'>>'", "'+'", "'-'", "'/'", "'%'", 
		"'//'", "'~'", "'{'", "'}'", "'<'", "'>'", "'=='", "'>='", "'<='", "'<>'", 
		"'!='", "'@'", "'->'", "'+='", "'-='", "'*='", "'@='", "'/='", "'%='", 
		"'&='", "'|='", "'^='", "'<<='", "'>>='", "'**='", "'//='",
	];
	private static readonly _SYMBOLIC_NAMES: (string|undefined)[] = [
		undefined, "STRING", "NUMBER", "INTEGER", "DEF", "RETURN", "RAISE", "FROM", 
		"IMPORT", "AS", "GLOBAL", "NONLOCAL", "ASSERT", "IF", "ELIF", "ELSE", 
		"WHILE", "FOR", "IN", "TRY", "FINALLY", "WITH", "EXCEPT", "LAMBDA", "OR", 
		"AND", "NOT", "IS", "NONE", "TRUE", "FALSE", "CLASS", "YIELD", "DEL", 
		"PASS", "CONTINUE", "BREAK", "ASYNC", "AWAIT", "NEWLINE", "NAME", "STRING_LITERAL", 
		"BYTES_LITERAL", "DECIMAL_INTEGER", "OCT_INTEGER", "HEX_INTEGER", "BIN_INTEGER", 
		"FLOAT_NUMBER", "IMAG_NUMBER", "DOT", "ELLIPSIS", "STAR", "OPEN_PAREN", 
		"CLOSE_PAREN", "COMMA", "COLON", "SEMI_COLON", "POWER", "ASSIGN", "OPEN_BRACK", 
		"CLOSE_BRACK", "OR_OP", "XOR", "AND_OP", "LEFT_SHIFT", "RIGHT_SHIFT", 
		"ADD", "MINUS", "DIV", "MOD", "IDIV", "NOT_OP", "OPEN_BRACE", "CLOSE_BRACE", 
		"LESS_THAN", "GREATER_THAN", "EQUALS", "GT_EQ", "LT_EQ", "NOT_EQ_1", "NOT_EQ_2", 
		"AT", "ARROW", "ADD_ASSIGN", "SUB_ASSIGN", "MULT_ASSIGN", "AT_ASSIGN", 
		"DIV_ASSIGN", "MOD_ASSIGN", "AND_ASSIGN", "OR_ASSIGN", "XOR_ASSIGN", "LEFT_SHIFT_ASSIGN", 
		"RIGHT_SHIFT_ASSIGN", "POWER_ASSIGN", "IDIV_ASSIGN", "SKIP_", "UNKNOWN_CHAR", 
		"INDENT", "DEDENT",
	];
	public static readonly VOCABULARY: Vocabulary = new VocabularyImpl(Python3Parser._LITERAL_NAMES, Python3Parser._SYMBOLIC_NAMES, []);

	public override get vocabulary(): Vocabulary {
		return Python3Parser.VOCABULARY;
	}
	// tslint:enable:no-trailing-whitespace

	public override get grammarFileName(): string { return "Python3.g4"; }

	public override get ruleNames(): string[] { return Python3Parser.ruleNames; }

	public override get serializedATN(): number[] { return Python3Parser._serializedATN; }

	protected createFailedPredicateException(predicate?: string, message?: string): FailedPredicateException {
		return new FailedPredicateException(this, predicate, message);
	}

	public override addParseListener(listener: Python3Listener): this {
		return super.addParseListener(listener);
	}

	constructor(input: TokenStream) {
		super(input);
		this._interp = new ParserATNSimulator(Python3Parser._ATN, this);
	}

	// @RuleVersion(0)
	public single_input(): Single_inputContext {
		let _localctx: Single_inputContext = new Single_inputContext(this._ctx, this.state);
		this.enterRule(_localctx, 0, Python3Parser.RULE_single_input);
		try {
			this.state = 179;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 39:
				this.enterOuterAlt(_localctx, 1);
				{
				this.state = 174;
				this.match(Python3Parser.NEWLINE);
				}
				break;
			case 1:
			case 2:
			case 5:
			case 6:
			case 7:
			case 8:
			case 10:
			case 11:
			case 12:
			case 23:
			case 26:
			case 28:
			case 29:
			case 30:
			case 32:
			case 33:
			case 34:
			case 35:
			case 36:
			case 38:
			case 40:
			case 50:
			case 51:
			case 52:
			case 59:
			case 66:
			case 67:
			case 71:
			case 72:
				this.enterOuterAlt(_localctx, 2);
				{
				this.state = 175;
				this.simple_stmt();
				}
				break;
			case 4:
			case 13:
			case 16:
			case 17:
			case 19:
			case 21:
			case 31:
			case 37:
			case 81:
				this.enterOuterAlt(_localctx, 3);
				{
				this.state = 176;
				this.compound_stmt();
				this.state = 177;
				this.match(Python3Parser.NEWLINE);
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public file_input(): File_inputContext {
		let _localctx: File_inputContext = new File_inputContext(this._ctx, this.state);
		this.enterRule(_localctx, 2, Python3Parser.RULE_file_input);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 185;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while ((((_la) & ~0x1F) === 0 && ((1 << _la) & ((1 << 1) | (1 << 2) | (1 << 4) | (1 << 5) | (1 << 6) | (1 << 7) | (1 << 8) | (1 << 10) | (1 << 11) | (1 << 12) | (1 << 13) | (1 << 16) | (1 << 17) | (1 << 19) | (1 << 21) | (1 << 23) | (1 << 26) | (1 << 28) | (1 << 29) | (1 << 30) | (1 << 31))) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & ((1 << (32 - 32)) | (1 << (33 - 32)) | (1 << (34 - 32)) | (1 << (35 - 32)) | (1 << (36 - 32)) | (1 << (37 - 32)) | (1 << (38 - 32)) | (1 << (39 - 32)) | (1 << (40 - 32)) | (1 << (50 - 32)) | (1 << (51 - 32)) | (1 << (52 - 32)) | (1 << (59 - 32)))) !== 0) || ((((_la - 66)) & ~0x1F) === 0 && ((1 << (_la - 66)) & ((1 << (66 - 66)) | (1 << (67 - 66)) | (1 << (71 - 66)) | (1 << (72 - 66)) | (1 << (81 - 66)))) !== 0)) {
				{
				this.state = 183;
				this._errHandler.sync(this);
				switch (this._input.LA(1)) {
				case 39:
					{
					this.state = 181;
					this.match(Python3Parser.NEWLINE);
					}
					break;
				case 1:
				case 2:
				case 4:
				case 5:
				case 6:
				case 7:
				case 8:
				case 10:
				case 11:
				case 12:
				case 13:
				case 16:
				case 17:
				case 19:
				case 21:
				case 23:
				case 26:
				case 28:
				case 29:
				case 30:
				case 31:
				case 32:
				case 33:
				case 34:
				case 35:
				case 36:
				case 37:
				case 38:
				case 40:
				case 50:
				case 51:
				case 52:
				case 59:
				case 66:
				case 67:
				case 71:
				case 72:
				case 81:
					{
					this.state = 182;
					this.stmt();
					}
					break;
				default:
					throw new NoViableAltException(this);
				}
				}
				this.state = 187;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			this.state = 188;
			this.match(Python3Parser.EOF);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public eval_input(): Eval_inputContext {
		let _localctx: Eval_inputContext = new Eval_inputContext(this._ctx, this.state);
		this.enterRule(_localctx, 4, Python3Parser.RULE_eval_input);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 190;
			this.testlist();
			this.state = 194;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la === 39) {
				{
				{
				this.state = 191;
				this.match(Python3Parser.NEWLINE);
				}
				}
				this.state = 196;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			this.state = 197;
			this.match(Python3Parser.EOF);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public decorator(): DecoratorContext {
		let _localctx: DecoratorContext = new DecoratorContext(this._ctx, this.state);
		this.enterRule(_localctx, 6, Python3Parser.RULE_decorator);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 199;
			this.match(Python3Parser.AT);
			this.state = 200;
			this.dotted_name();
			this.state = 206;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la === 52) {
				{
				this.state = 201;
				this.match(Python3Parser.OPEN_PAREN);
				this.state = 203;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if ((((_la) & ~0x1F) === 0 && ((1 << _la) & ((1 << 1) | (1 << 2) | (1 << 23) | (1 << 26) | (1 << 28) | (1 << 29) | (1 << 30))) !== 0) || ((((_la - 38)) & ~0x1F) === 0 && ((1 << (_la - 38)) & ((1 << (38 - 38)) | (1 << (40 - 38)) | (1 << (50 - 38)) | (1 << (51 - 38)) | (1 << (52 - 38)) | (1 << (57 - 38)) | (1 << (59 - 38)) | (1 << (66 - 38)) | (1 << (67 - 38)))) !== 0) || _la === 71 || _la === 72) {
					{
					this.state = 202;
					this.arglist();
					}
				}

				this.state = 205;
				this.match(Python3Parser.CLOSE_PAREN);
				}
			}

			this.state = 208;
			this.match(Python3Parser.NEWLINE);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public decorators(): DecoratorsContext {
		let _localctx: DecoratorsContext = new DecoratorsContext(this._ctx, this.state);
		this.enterRule(_localctx, 8, Python3Parser.RULE_decorators);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 211;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			do {
				{
				{
				this.state = 210;
				this.decorator();
				}
				}
				this.state = 213;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			} while (_la === 81);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public decorated(): DecoratedContext {
		let _localctx: DecoratedContext = new DecoratedContext(this._ctx, this.state);
		this.enterRule(_localctx, 10, Python3Parser.RULE_decorated);
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 215;
			this.decorators();
			this.state = 219;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 31:
				{
				this.state = 216;
				this.classdef();
				}
				break;
			case 4:
				{
				this.state = 217;
				this.funcdef();
				}
				break;
			case 37:
				{
				this.state = 218;
				this.async_funcdef();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public async_funcdef(): Async_funcdefContext {
		let _localctx: Async_funcdefContext = new Async_funcdefContext(this._ctx, this.state);
		this.enterRule(_localctx, 12, Python3Parser.RULE_async_funcdef);
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 221;
			this.match(Python3Parser.ASYNC);
			this.state = 222;
			this.funcdef();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public funcdef(): FuncdefContext {
		let _localctx: FuncdefContext = new FuncdefContext(this._ctx, this.state);
		this.enterRule(_localctx, 14, Python3Parser.RULE_funcdef);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 224;
			this.match(Python3Parser.DEF);
			this.state = 225;
			this.match(Python3Parser.NAME);
			this.state = 226;
			this.parameters();
			this.state = 229;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la === 82) {
				{
				this.state = 227;
				this.match(Python3Parser.ARROW);
				this.state = 228;
				this.test();
				}
			}

			this.state = 231;
			this.match(Python3Parser.COLON);
			this.state = 232;
			this.suite();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public parameters(): ParametersContext {
		let _localctx: ParametersContext = new ParametersContext(this._ctx, this.state);
		this.enterRule(_localctx, 16, Python3Parser.RULE_parameters);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 234;
			this.match(Python3Parser.OPEN_PAREN);
			this.state = 236;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (((((_la - 40)) & ~0x1F) === 0 && ((1 << (_la - 40)) & ((1 << (40 - 40)) | (1 << (51 - 40)) | (1 << (57 - 40)))) !== 0)) {
				{
				this.state = 235;
				this.typedargslist();
				}
			}

			this.state = 238;
			this.match(Python3Parser.CLOSE_PAREN);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public typedargslist(): TypedargslistContext {
		let _localctx: TypedargslistContext = new TypedargslistContext(this._ctx, this.state);
		this.enterRule(_localctx, 18, Python3Parser.RULE_typedargslist);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 321;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 40:
				{
				this.state = 240;
				this.tfpdef();
				this.state = 243;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la === 58) {
					{
					this.state = 241;
					this.match(Python3Parser.ASSIGN);
					this.state = 242;
					this.test();
					}
				}

				this.state = 253;
				this._errHandler.sync(this);
				_alt = this.interpreter.adaptivePredict(this._input, 12, this._ctx);
				while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
					if (_alt === 1) {
						{
						{
						this.state = 245;
						this.match(Python3Parser.COMMA);
						this.state = 246;
						this.tfpdef();
						this.state = 249;
						this._errHandler.sync(this);
						_la = this._input.LA(1);
						if (_la === 58) {
							{
							this.state = 247;
							this.match(Python3Parser.ASSIGN);
							this.state = 248;
							this.test();
							}
						}

						}
						}
					}
					this.state = 255;
					this._errHandler.sync(this);
					_alt = this.interpreter.adaptivePredict(this._input, 12, this._ctx);
				}
				this.state = 289;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la === 54) {
					{
					this.state = 256;
					this.match(Python3Parser.COMMA);
					this.state = 287;
					this._errHandler.sync(this);
					switch (this._input.LA(1)) {
					case 51:
						{
						this.state = 257;
						this.match(Python3Parser.STAR);
						this.state = 259;
						this._errHandler.sync(this);
						_la = this._input.LA(1);
						if (_la === 40) {
							{
							this.state = 258;
							this.tfpdef();
							}
						}

						this.state = 269;
						this._errHandler.sync(this);
						_alt = this.interpreter.adaptivePredict(this._input, 15, this._ctx);
						while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
							if (_alt === 1) {
								{
								{
								this.state = 261;
								this.match(Python3Parser.COMMA);
								this.state = 262;
								this.tfpdef();
								this.state = 265;
								this._errHandler.sync(this);
								_la = this._input.LA(1);
								if (_la === 58) {
									{
									this.state = 263;
									this.match(Python3Parser.ASSIGN);
									this.state = 264;
									this.test();
									}
								}

								}
								}
							}
							this.state = 271;
							this._errHandler.sync(this);
							_alt = this.interpreter.adaptivePredict(this._input, 15, this._ctx);
						}
						this.state = 280;
						this._errHandler.sync(this);
						_la = this._input.LA(1);
						if (_la === 54) {
							{
							this.state = 272;
							this.match(Python3Parser.COMMA);
							this.state = 278;
							this._errHandler.sync(this);
							_la = this._input.LA(1);
							if (_la === 57) {
								{
								this.state = 273;
								this.match(Python3Parser.POWER);
								this.state = 274;
								this.tfpdef();
								this.state = 276;
								this._errHandler.sync(this);
								_la = this._input.LA(1);
								if (_la === 54) {
									{
									this.state = 275;
									this.match(Python3Parser.COMMA);
									}
								}

								}
							}

							}
						}

						}
						break;
					case 57:
						{
						this.state = 282;
						this.match(Python3Parser.POWER);
						this.state = 283;
						this.tfpdef();
						this.state = 285;
						this._errHandler.sync(this);
						_la = this._input.LA(1);
						if (_la === 54) {
							{
							this.state = 284;
							this.match(Python3Parser.COMMA);
							}
						}

						}
						break;
					case 53:
						break;
					default:
						break;
					}
					}
				}

				}
				break;
			case 51:
				{
				this.state = 291;
				this.match(Python3Parser.STAR);
				this.state = 293;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la === 40) {
					{
					this.state = 292;
					this.tfpdef();
					}
				}

				this.state = 303;
				this._errHandler.sync(this);
				_alt = this.interpreter.adaptivePredict(this._input, 24, this._ctx);
				while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
					if (_alt === 1) {
						{
						{
						this.state = 295;
						this.match(Python3Parser.COMMA);
						this.state = 296;
						this.tfpdef();
						this.state = 299;
						this._errHandler.sync(this);
						_la = this._input.LA(1);
						if (_la === 58) {
							{
							this.state = 297;
							this.match(Python3Parser.ASSIGN);
							this.state = 298;
							this.test();
							}
						}

						}
						}
					}
					this.state = 305;
					this._errHandler.sync(this);
					_alt = this.interpreter.adaptivePredict(this._input, 24, this._ctx);
				}
				this.state = 314;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la === 54) {
					{
					this.state = 306;
					this.match(Python3Parser.COMMA);
					this.state = 312;
					this._errHandler.sync(this);
					_la = this._input.LA(1);
					if (_la === 57) {
						{
						this.state = 307;
						this.match(Python3Parser.POWER);
						this.state = 308;
						this.tfpdef();
						this.state = 310;
						this._errHandler.sync(this);
						_la = this._input.LA(1);
						if (_la === 54) {
							{
							this.state = 309;
							this.match(Python3Parser.COMMA);
							}
						}

						}
					}

					}
				}

				}
				break;
			case 57:
				{
				this.state = 316;
				this.match(Python3Parser.POWER);
				this.state = 317;
				this.tfpdef();
				this.state = 319;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la === 54) {
					{
					this.state = 318;
					this.match(Python3Parser.COMMA);
					}
				}

				}
				break;
			default:
				throw new NoViableAltException(this);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public tfpdef(): TfpdefContext {
		let _localctx: TfpdefContext = new TfpdefContext(this._ctx, this.state);
		this.enterRule(_localctx, 20, Python3Parser.RULE_tfpdef);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 323;
			this.match(Python3Parser.NAME);
			this.state = 326;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la === 55) {
				{
				this.state = 324;
				this.match(Python3Parser.COLON);
				this.state = 325;
				this.test();
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public varargslist(): VarargslistContext {
		let _localctx: VarargslistContext = new VarargslistContext(this._ctx, this.state);
		this.enterRule(_localctx, 22, Python3Parser.RULE_varargslist);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 409;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 40:
				{
				this.state = 328;
				this.vfpdef();
				this.state = 331;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la === 58) {
					{
					this.state = 329;
					this.match(Python3Parser.ASSIGN);
					this.state = 330;
					this.test();
					}
				}

				this.state = 341;
				this._errHandler.sync(this);
				_alt = this.interpreter.adaptivePredict(this._input, 33, this._ctx);
				while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
					if (_alt === 1) {
						{
						{
						this.state = 333;
						this.match(Python3Parser.COMMA);
						this.state = 334;
						this.vfpdef();
						this.state = 337;
						this._errHandler.sync(this);
						_la = this._input.LA(1);
						if (_la === 58) {
							{
							this.state = 335;
							this.match(Python3Parser.ASSIGN);
							this.state = 336;
							this.test();
							}
						}

						}
						}
					}
					this.state = 343;
					this._errHandler.sync(this);
					_alt = this.interpreter.adaptivePredict(this._input, 33, this._ctx);
				}
				this.state = 377;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la === 54) {
					{
					this.state = 344;
					this.match(Python3Parser.COMMA);
					this.state = 375;
					this._errHandler.sync(this);
					switch (this._input.LA(1)) {
					case 51:
						{
						this.state = 345;
						this.match(Python3Parser.STAR);
						this.state = 347;
						this._errHandler.sync(this);
						_la = this._input.LA(1);
						if (_la === 40) {
							{
							this.state = 346;
							this.vfpdef();
							}
						}

						this.state = 357;
						this._errHandler.sync(this);
						_alt = this.interpreter.adaptivePredict(this._input, 36, this._ctx);
						while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
							if (_alt === 1) {
								{
								{
								this.state = 349;
								this.match(Python3Parser.COMMA);
								this.state = 350;
								this.vfpdef();
								this.state = 353;
								this._errHandler.sync(this);
								_la = this._input.LA(1);
								if (_la === 58) {
									{
									this.state = 351;
									this.match(Python3Parser.ASSIGN);
									this.state = 352;
									this.test();
									}
								}

								}
								}
							}
							this.state = 359;
							this._errHandler.sync(this);
							_alt = this.interpreter.adaptivePredict(this._input, 36, this._ctx);
						}
						this.state = 368;
						this._errHandler.sync(this);
						_la = this._input.LA(1);
						if (_la === 54) {
							{
							this.state = 360;
							this.match(Python3Parser.COMMA);
							this.state = 366;
							this._errHandler.sync(this);
							_la = this._input.LA(1);
							if (_la === 57) {
								{
								this.state = 361;
								this.match(Python3Parser.POWER);
								this.state = 362;
								this.vfpdef();
								this.state = 364;
								this._errHandler.sync(this);
								_la = this._input.LA(1);
								if (_la === 54) {
									{
									this.state = 363;
									this.match(Python3Parser.COMMA);
									}
								}

								}
							}

							}
						}

						}
						break;
					case 57:
						{
						this.state = 370;
						this.match(Python3Parser.POWER);
						this.state = 371;
						this.vfpdef();
						this.state = 373;
						this._errHandler.sync(this);
						_la = this._input.LA(1);
						if (_la === 54) {
							{
							this.state = 372;
							this.match(Python3Parser.COMMA);
							}
						}

						}
						break;
					case 55:
						break;
					default:
						break;
					}
					}
				}

				}
				break;
			case 51:
				{
				this.state = 379;
				this.match(Python3Parser.STAR);
				this.state = 381;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la === 40) {
					{
					this.state = 380;
					this.vfpdef();
					}
				}

				this.state = 391;
				this._errHandler.sync(this);
				_alt = this.interpreter.adaptivePredict(this._input, 45, this._ctx);
				while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
					if (_alt === 1) {
						{
						{
						this.state = 383;
						this.match(Python3Parser.COMMA);
						this.state = 384;
						this.vfpdef();
						this.state = 387;
						this._errHandler.sync(this);
						_la = this._input.LA(1);
						if (_la === 58) {
							{
							this.state = 385;
							this.match(Python3Parser.ASSIGN);
							this.state = 386;
							this.test();
							}
						}

						}
						}
					}
					this.state = 393;
					this._errHandler.sync(this);
					_alt = this.interpreter.adaptivePredict(this._input, 45, this._ctx);
				}
				this.state = 402;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la === 54) {
					{
					this.state = 394;
					this.match(Python3Parser.COMMA);
					this.state = 400;
					this._errHandler.sync(this);
					_la = this._input.LA(1);
					if (_la === 57) {
						{
						this.state = 395;
						this.match(Python3Parser.POWER);
						this.state = 396;
						this.vfpdef();
						this.state = 398;
						this._errHandler.sync(this);
						_la = this._input.LA(1);
						if (_la === 54) {
							{
							this.state = 397;
							this.match(Python3Parser.COMMA);
							}
						}

						}
					}

					}
				}

				}
				break;
			case 57:
				{
				this.state = 404;
				this.match(Python3Parser.POWER);
				this.state = 405;
				this.vfpdef();
				this.state = 407;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la === 54) {
					{
					this.state = 406;
					this.match(Python3Parser.COMMA);
					}
				}

				}
				break;
			default:
				throw new NoViableAltException(this);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public vfpdef(): VfpdefContext {
		let _localctx: VfpdefContext = new VfpdefContext(this._ctx, this.state);
		this.enterRule(_localctx, 24, Python3Parser.RULE_vfpdef);
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 411;
			this.match(Python3Parser.NAME);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public stmt(): StmtContext {
		let _localctx: StmtContext = new StmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 26, Python3Parser.RULE_stmt);
		try {
			this.state = 415;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 1:
			case 2:
			case 5:
			case 6:
			case 7:
			case 8:
			case 10:
			case 11:
			case 12:
			case 23:
			case 26:
			case 28:
			case 29:
			case 30:
			case 32:
			case 33:
			case 34:
			case 35:
			case 36:
			case 38:
			case 40:
			case 50:
			case 51:
			case 52:
			case 59:
			case 66:
			case 67:
			case 71:
			case 72:
				this.enterOuterAlt(_localctx, 1);
				{
				this.state = 413;
				this.simple_stmt();
				}
				break;
			case 4:
			case 13:
			case 16:
			case 17:
			case 19:
			case 21:
			case 31:
			case 37:
			case 81:
				this.enterOuterAlt(_localctx, 2);
				{
				this.state = 414;
				this.compound_stmt();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public simple_stmt(): Simple_stmtContext {
		let _localctx: Simple_stmtContext = new Simple_stmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 28, Python3Parser.RULE_simple_stmt);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 417;
			this.small_stmt();
			this.state = 422;
			this._errHandler.sync(this);
			_alt = this.interpreter.adaptivePredict(this._input, 52, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 418;
					this.match(Python3Parser.SEMI_COLON);
					this.state = 419;
					this.small_stmt();
					}
					}
				}
				this.state = 424;
				this._errHandler.sync(this);
				_alt = this.interpreter.adaptivePredict(this._input, 52, this._ctx);
			}
			this.state = 426;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la === 56) {
				{
				this.state = 425;
				this.match(Python3Parser.SEMI_COLON);
				}
			}

			this.state = 428;
			this.match(Python3Parser.NEWLINE);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public small_stmt(): Small_stmtContext {
		let _localctx: Small_stmtContext = new Small_stmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 30, Python3Parser.RULE_small_stmt);
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 438;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 1:
			case 2:
			case 23:
			case 26:
			case 28:
			case 29:
			case 30:
			case 38:
			case 40:
			case 50:
			case 51:
			case 52:
			case 59:
			case 66:
			case 67:
			case 71:
			case 72:
				{
				this.state = 430;
				this.expr_stmt();
				}
				break;
			case 33:
				{
				this.state = 431;
				this.del_stmt();
				}
				break;
			case 34:
				{
				this.state = 432;
				this.pass_stmt();
				}
				break;
			case 5:
			case 6:
			case 32:
			case 35:
			case 36:
				{
				this.state = 433;
				this.flow_stmt();
				}
				break;
			case 7:
			case 8:
				{
				this.state = 434;
				this.import_stmt();
				}
				break;
			case 10:
				{
				this.state = 435;
				this.global_stmt();
				}
				break;
			case 11:
				{
				this.state = 436;
				this.nonlocal_stmt();
				}
				break;
			case 12:
				{
				this.state = 437;
				this.assert_stmt();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public expr_stmt(): Expr_stmtContext {
		let _localctx: Expr_stmtContext = new Expr_stmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 32, Python3Parser.RULE_expr_stmt);
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 440;
			this.testlist_star_expr();
			this.state = 448;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 55:
				{
				this.state = 441;
				this.annassign();
				}
				break;
			case 83:
			case 84:
			case 85:
			case 86:
			case 87:
			case 88:
			case 89:
			case 90:
			case 91:
			case 92:
			case 93:
			case 94:
			case 95:
				{
				this.state = 442;
				this.augassign();
				this.state = 445;
				this._errHandler.sync(this);
				switch (this._input.LA(1)) {
				case 32:
					{
					this.state = 443;
					this.yield_expr();
					}
					break;
				case 1:
				case 2:
				case 23:
				case 26:
				case 28:
				case 29:
				case 30:
				case 38:
				case 40:
				case 50:
				case 52:
				case 59:
				case 66:
				case 67:
				case 71:
				case 72:
					{
					this.state = 444;
					this.testlist();
					}
					break;
				default:
					throw new NoViableAltException(this);
				}
				}
				break;
			case 39:
			case 56:
			case 58:
				{
				this.state = 447;
				this.simple_assign();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public simple_assign(): Simple_assignContext {
		let _localctx: Simple_assignContext = new Simple_assignContext(this._ctx, this.state);
		this.enterRule(_localctx, 34, Python3Parser.RULE_simple_assign);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 457;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la === 58) {
				{
				{
				this.state = 450;
				this.match(Python3Parser.ASSIGN);
				this.state = 453;
				this._errHandler.sync(this);
				switch (this._input.LA(1)) {
				case 32:
					{
					this.state = 451;
					this.yield_expr();
					}
					break;
				case 1:
				case 2:
				case 23:
				case 26:
				case 28:
				case 29:
				case 30:
				case 38:
				case 40:
				case 50:
				case 51:
				case 52:
				case 59:
				case 66:
				case 67:
				case 71:
				case 72:
					{
					this.state = 452;
					this.testlist_star_expr();
					}
					break;
				default:
					throw new NoViableAltException(this);
				}
				}
				}
				this.state = 459;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public annassign(): AnnassignContext {
		let _localctx: AnnassignContext = new AnnassignContext(this._ctx, this.state);
		this.enterRule(_localctx, 36, Python3Parser.RULE_annassign);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 460;
			this.match(Python3Parser.COLON);
			this.state = 461;
			this.test();
			this.state = 464;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la === 58) {
				{
				this.state = 462;
				this.match(Python3Parser.ASSIGN);
				this.state = 463;
				this.test();
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public testlist_star_expr(): Testlist_star_exprContext {
		let _localctx: Testlist_star_exprContext = new Testlist_star_exprContext(this._ctx, this.state);
		this.enterRule(_localctx, 38, Python3Parser.RULE_testlist_star_expr);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 468;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 1:
			case 2:
			case 23:
			case 26:
			case 28:
			case 29:
			case 30:
			case 38:
			case 40:
			case 50:
			case 52:
			case 59:
			case 66:
			case 67:
			case 71:
			case 72:
				{
				this.state = 466;
				this.test();
				}
				break;
			case 51:
				{
				this.state = 467;
				this.star_expr();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
			this.state = 477;
			this._errHandler.sync(this);
			_alt = this.interpreter.adaptivePredict(this._input, 62, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 470;
					this.match(Python3Parser.COMMA);
					this.state = 473;
					this._errHandler.sync(this);
					switch (this._input.LA(1)) {
					case 1:
					case 2:
					case 23:
					case 26:
					case 28:
					case 29:
					case 30:
					case 38:
					case 40:
					case 50:
					case 52:
					case 59:
					case 66:
					case 67:
					case 71:
					case 72:
						{
						this.state = 471;
						this.test();
						}
						break;
					case 51:
						{
						this.state = 472;
						this.star_expr();
						}
						break;
					default:
						throw new NoViableAltException(this);
					}
					}
					}
				}
				this.state = 479;
				this._errHandler.sync(this);
				_alt = this.interpreter.adaptivePredict(this._input, 62, this._ctx);
			}
			this.state = 481;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la === 54) {
				{
				this.state = 480;
				this.match(Python3Parser.COMMA);
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public augassign(): AugassignContext {
		let _localctx: AugassignContext = new AugassignContext(this._ctx, this.state);
		this.enterRule(_localctx, 40, Python3Parser.RULE_augassign);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 483;
			_la = this._input.LA(1);
			if (!(((((_la - 83)) & ~0x1F) === 0 && ((1 << (_la - 83)) & ((1 << (83 - 83)) | (1 << (84 - 83)) | (1 << (85 - 83)) | (1 << (86 - 83)) | (1 << (87 - 83)) | (1 << (88 - 83)) | (1 << (89 - 83)) | (1 << (90 - 83)) | (1 << (91 - 83)) | (1 << (92 - 83)) | (1 << (93 - 83)) | (1 << (94 - 83)) | (1 << (95 - 83)))) !== 0))) {
			this._errHandler.recoverInline(this);
			} else {
				if (this._input.LA(1) === Token.EOF) {
					this.matchedEOF = true;
				}

				this._errHandler.reportMatch(this);
				this.consume();
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public del_stmt(): Del_stmtContext {
		let _localctx: Del_stmtContext = new Del_stmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 42, Python3Parser.RULE_del_stmt);
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 485;
			this.match(Python3Parser.DEL);
			this.state = 486;
			this.exprlist();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public pass_stmt(): Pass_stmtContext {
		let _localctx: Pass_stmtContext = new Pass_stmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 44, Python3Parser.RULE_pass_stmt);
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 488;
			this.match(Python3Parser.PASS);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public flow_stmt(): Flow_stmtContext {
		let _localctx: Flow_stmtContext = new Flow_stmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 46, Python3Parser.RULE_flow_stmt);
		try {
			this.state = 495;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 36:
				this.enterOuterAlt(_localctx, 1);
				{
				this.state = 490;
				this.break_stmt();
				}
				break;
			case 35:
				this.enterOuterAlt(_localctx, 2);
				{
				this.state = 491;
				this.continue_stmt();
				}
				break;
			case 5:
				this.enterOuterAlt(_localctx, 3);
				{
				this.state = 492;
				this.return_stmt();
				}
				break;
			case 6:
				this.enterOuterAlt(_localctx, 4);
				{
				this.state = 493;
				this.raise_stmt();
				}
				break;
			case 32:
				this.enterOuterAlt(_localctx, 5);
				{
				this.state = 494;
				this.yield_stmt();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public break_stmt(): Break_stmtContext {
		let _localctx: Break_stmtContext = new Break_stmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 48, Python3Parser.RULE_break_stmt);
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 497;
			this.match(Python3Parser.BREAK);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public continue_stmt(): Continue_stmtContext {
		let _localctx: Continue_stmtContext = new Continue_stmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 50, Python3Parser.RULE_continue_stmt);
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 499;
			this.match(Python3Parser.CONTINUE);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public return_stmt(): Return_stmtContext {
		let _localctx: Return_stmtContext = new Return_stmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 52, Python3Parser.RULE_return_stmt);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 501;
			this.match(Python3Parser.RETURN);
			this.state = 503;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if ((((_la) & ~0x1F) === 0 && ((1 << _la) & ((1 << 1) | (1 << 2) | (1 << 23) | (1 << 26) | (1 << 28) | (1 << 29) | (1 << 30))) !== 0) || ((((_la - 38)) & ~0x1F) === 0 && ((1 << (_la - 38)) & ((1 << (38 - 38)) | (1 << (40 - 38)) | (1 << (50 - 38)) | (1 << (52 - 38)) | (1 << (59 - 38)) | (1 << (66 - 38)) | (1 << (67 - 38)))) !== 0) || _la === 71 || _la === 72) {
				{
				this.state = 502;
				this.testlist();
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public yield_stmt(): Yield_stmtContext {
		let _localctx: Yield_stmtContext = new Yield_stmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 54, Python3Parser.RULE_yield_stmt);
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 505;
			this.yield_expr();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public raise_stmt(): Raise_stmtContext {
		let _localctx: Raise_stmtContext = new Raise_stmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 56, Python3Parser.RULE_raise_stmt);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 507;
			this.match(Python3Parser.RAISE);
			this.state = 513;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if ((((_la) & ~0x1F) === 0 && ((1 << _la) & ((1 << 1) | (1 << 2) | (1 << 23) | (1 << 26) | (1 << 28) | (1 << 29) | (1 << 30))) !== 0) || ((((_la - 38)) & ~0x1F) === 0 && ((1 << (_la - 38)) & ((1 << (38 - 38)) | (1 << (40 - 38)) | (1 << (50 - 38)) | (1 << (52 - 38)) | (1 << (59 - 38)) | (1 << (66 - 38)) | (1 << (67 - 38)))) !== 0) || _la === 71 || _la === 72) {
				{
				this.state = 508;
				this.test();
				this.state = 511;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la === 7) {
					{
					this.state = 509;
					this.match(Python3Parser.FROM);
					this.state = 510;
					this.test();
					}
				}

				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public import_stmt(): Import_stmtContext {
		let _localctx: Import_stmtContext = new Import_stmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 58, Python3Parser.RULE_import_stmt);
		try {
			this.state = 517;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 8:
				this.enterOuterAlt(_localctx, 1);
				{
				this.state = 515;
				this.import_name();
				}
				break;
			case 7:
				this.enterOuterAlt(_localctx, 2);
				{
				this.state = 516;
				this.import_from();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public import_name(): Import_nameContext {
		let _localctx: Import_nameContext = new Import_nameContext(this._ctx, this.state);
		this.enterRule(_localctx, 60, Python3Parser.RULE_import_name);
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 519;
			this.match(Python3Parser.IMPORT);
			this.state = 520;
			this.dotted_as_names();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public import_from(): Import_fromContext {
		let _localctx: Import_fromContext = new Import_fromContext(this._ctx, this.state);
		this.enterRule(_localctx, 62, Python3Parser.RULE_import_from);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			{
			this.state = 522;
			this.match(Python3Parser.FROM);
			this.state = 535;
			this._errHandler.sync(this);
			switch ( this.interpreter.adaptivePredict(this._input, 71, this._ctx) ) {
			case 1:
				{
				this.state = 526;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				while (_la === 49 || _la === 50) {
					{
					{
					this.state = 523;
					_la = this._input.LA(1);
					if (!(_la === 49 || _la === 50)) {
					this._errHandler.recoverInline(this);
					} else {
						if (this._input.LA(1) === Token.EOF) {
							this.matchedEOF = true;
						}

						this._errHandler.reportMatch(this);
						this.consume();
					}
					}
					}
					this.state = 528;
					this._errHandler.sync(this);
					_la = this._input.LA(1);
				}
				this.state = 529;
				this.dotted_name();
				}
				break;
			case 2:
				{
				this.state = 531;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				do {
					{
					{
					this.state = 530;
					_la = this._input.LA(1);
					if (!(_la === 49 || _la === 50)) {
					this._errHandler.recoverInline(this);
					} else {
						if (this._input.LA(1) === Token.EOF) {
							this.matchedEOF = true;
						}

						this._errHandler.reportMatch(this);
						this.consume();
					}
					}
					}
					this.state = 533;
					this._errHandler.sync(this);
					_la = this._input.LA(1);
				} while (_la === 49 || _la === 50);
				}
				break;
			}
			this.state = 537;
			this.match(Python3Parser.IMPORT);
			this.state = 544;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 51:
				{
				this.state = 538;
				this.match(Python3Parser.STAR);
				}
				break;
			case 52:
				{
				this.state = 539;
				this.match(Python3Parser.OPEN_PAREN);
				this.state = 540;
				this.import_as_names();
				this.state = 541;
				this.match(Python3Parser.CLOSE_PAREN);
				}
				break;
			case 40:
				{
				this.state = 543;
				this.import_as_names();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public import_as_name(): Import_as_nameContext {
		let _localctx: Import_as_nameContext = new Import_as_nameContext(this._ctx, this.state);
		this.enterRule(_localctx, 64, Python3Parser.RULE_import_as_name);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 546;
			this.match(Python3Parser.NAME);
			this.state = 549;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la === 9) {
				{
				this.state = 547;
				this.match(Python3Parser.AS);
				this.state = 548;
				this.match(Python3Parser.NAME);
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public dotted_as_name(): Dotted_as_nameContext {
		let _localctx: Dotted_as_nameContext = new Dotted_as_nameContext(this._ctx, this.state);
		this.enterRule(_localctx, 66, Python3Parser.RULE_dotted_as_name);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 551;
			this.dotted_name();
			this.state = 554;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la === 9) {
				{
				this.state = 552;
				this.match(Python3Parser.AS);
				this.state = 553;
				this.match(Python3Parser.NAME);
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public import_as_names(): Import_as_namesContext {
		let _localctx: Import_as_namesContext = new Import_as_namesContext(this._ctx, this.state);
		this.enterRule(_localctx, 68, Python3Parser.RULE_import_as_names);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 556;
			this.import_as_name();
			this.state = 561;
			this._errHandler.sync(this);
			_alt = this.interpreter.adaptivePredict(this._input, 75, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 557;
					this.match(Python3Parser.COMMA);
					this.state = 558;
					this.import_as_name();
					}
					}
				}
				this.state = 563;
				this._errHandler.sync(this);
				_alt = this.interpreter.adaptivePredict(this._input, 75, this._ctx);
			}
			this.state = 565;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la === 54) {
				{
				this.state = 564;
				this.match(Python3Parser.COMMA);
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public dotted_as_names(): Dotted_as_namesContext {
		let _localctx: Dotted_as_namesContext = new Dotted_as_namesContext(this._ctx, this.state);
		this.enterRule(_localctx, 70, Python3Parser.RULE_dotted_as_names);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 567;
			this.dotted_as_name();
			this.state = 572;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la === 54) {
				{
				{
				this.state = 568;
				this.match(Python3Parser.COMMA);
				this.state = 569;
				this.dotted_as_name();
				}
				}
				this.state = 574;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public dotted_name(): Dotted_nameContext {
		let _localctx: Dotted_nameContext = new Dotted_nameContext(this._ctx, this.state);
		this.enterRule(_localctx, 72, Python3Parser.RULE_dotted_name);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 575;
			this.match(Python3Parser.NAME);
			this.state = 580;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la === 49) {
				{
				{
				this.state = 576;
				this.match(Python3Parser.DOT);
				this.state = 577;
				this.match(Python3Parser.NAME);
				}
				}
				this.state = 582;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public global_stmt(): Global_stmtContext {
		let _localctx: Global_stmtContext = new Global_stmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 74, Python3Parser.RULE_global_stmt);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 583;
			this.match(Python3Parser.GLOBAL);
			this.state = 584;
			this.match(Python3Parser.NAME);
			this.state = 589;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la === 54) {
				{
				{
				this.state = 585;
				this.match(Python3Parser.COMMA);
				this.state = 586;
				this.match(Python3Parser.NAME);
				}
				}
				this.state = 591;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public nonlocal_stmt(): Nonlocal_stmtContext {
		let _localctx: Nonlocal_stmtContext = new Nonlocal_stmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 76, Python3Parser.RULE_nonlocal_stmt);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 592;
			this.match(Python3Parser.NONLOCAL);
			this.state = 593;
			this.match(Python3Parser.NAME);
			this.state = 598;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la === 54) {
				{
				{
				this.state = 594;
				this.match(Python3Parser.COMMA);
				this.state = 595;
				this.match(Python3Parser.NAME);
				}
				}
				this.state = 600;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public assert_stmt(): Assert_stmtContext {
		let _localctx: Assert_stmtContext = new Assert_stmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 78, Python3Parser.RULE_assert_stmt);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 601;
			this.match(Python3Parser.ASSERT);
			this.state = 602;
			this.test();
			this.state = 605;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la === 54) {
				{
				this.state = 603;
				this.match(Python3Parser.COMMA);
				this.state = 604;
				this.test();
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public compound_stmt(): Compound_stmtContext {
		let _localctx: Compound_stmtContext = new Compound_stmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 80, Python3Parser.RULE_compound_stmt);
		try {
			this.state = 616;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 13:
				this.enterOuterAlt(_localctx, 1);
				{
				this.state = 607;
				this.if_stmt();
				}
				break;
			case 16:
				this.enterOuterAlt(_localctx, 2);
				{
				this.state = 608;
				this.while_stmt();
				}
				break;
			case 17:
				this.enterOuterAlt(_localctx, 3);
				{
				this.state = 609;
				this.for_stmt();
				}
				break;
			case 19:
				this.enterOuterAlt(_localctx, 4);
				{
				this.state = 610;
				this.try_stmt();
				}
				break;
			case 21:
				this.enterOuterAlt(_localctx, 5);
				{
				this.state = 611;
				this.with_stmt();
				}
				break;
			case 4:
				this.enterOuterAlt(_localctx, 6);
				{
				this.state = 612;
				this.funcdef();
				}
				break;
			case 31:
				this.enterOuterAlt(_localctx, 7);
				{
				this.state = 613;
				this.classdef();
				}
				break;
			case 81:
				this.enterOuterAlt(_localctx, 8);
				{
				this.state = 614;
				this.decorated();
				}
				break;
			case 37:
				this.enterOuterAlt(_localctx, 9);
				{
				this.state = 615;
				this.async_stmt();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public async_stmt(): Async_stmtContext {
		let _localctx: Async_stmtContext = new Async_stmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 82, Python3Parser.RULE_async_stmt);
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 618;
			this.match(Python3Parser.ASYNC);
			this.state = 622;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 4:
				{
				this.state = 619;
				this.funcdef();
				}
				break;
			case 21:
				{
				this.state = 620;
				this.with_stmt();
				}
				break;
			case 17:
				{
				this.state = 621;
				this.for_stmt();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public if_stmt(): If_stmtContext {
		let _localctx: If_stmtContext = new If_stmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 84, Python3Parser.RULE_if_stmt);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 624;
			this.match(Python3Parser.IF);
			this.state = 625;
			this.test();
			this.state = 626;
			this.match(Python3Parser.COLON);
			this.state = 627;
			this.suite();
			this.state = 635;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la === 14) {
				{
				{
				this.state = 628;
				this.match(Python3Parser.ELIF);
				this.state = 629;
				this.test();
				this.state = 630;
				this.match(Python3Parser.COLON);
				this.state = 631;
				this.suite();
				}
				}
				this.state = 637;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			this.state = 641;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la === 15) {
				{
				this.state = 638;
				this.match(Python3Parser.ELSE);
				this.state = 639;
				this.match(Python3Parser.COLON);
				this.state = 640;
				this.suite();
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public while_stmt(): While_stmtContext {
		let _localctx: While_stmtContext = new While_stmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 86, Python3Parser.RULE_while_stmt);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 643;
			this.match(Python3Parser.WHILE);
			this.state = 644;
			this.test();
			this.state = 645;
			this.match(Python3Parser.COLON);
			this.state = 646;
			this.suite();
			this.state = 650;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la === 15) {
				{
				this.state = 647;
				this.match(Python3Parser.ELSE);
				this.state = 648;
				this.match(Python3Parser.COLON);
				this.state = 649;
				this.suite();
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public for_stmt(): For_stmtContext {
		let _localctx: For_stmtContext = new For_stmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 88, Python3Parser.RULE_for_stmt);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 652;
			this.match(Python3Parser.FOR);
			this.state = 653;
			this.exprlist();
			this.state = 654;
			this.match(Python3Parser.IN);
			this.state = 655;
			this.testlist();
			this.state = 656;
			this.match(Python3Parser.COLON);
			this.state = 657;
			this.suite();
			this.state = 661;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la === 15) {
				{
				this.state = 658;
				this.match(Python3Parser.ELSE);
				this.state = 659;
				this.match(Python3Parser.COLON);
				this.state = 660;
				this.suite();
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public try_stmt(): Try_stmtContext {
		let _localctx: Try_stmtContext = new Try_stmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 90, Python3Parser.RULE_try_stmt);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			{
			this.state = 663;
			this.match(Python3Parser.TRY);
			this.state = 664;
			this.match(Python3Parser.COLON);
			this.state = 665;
			this.suite();
			this.state = 687;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 22:
				{
				this.state = 670;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				do {
					{
					{
					this.state = 666;
					this.except_clause();
					this.state = 667;
					this.match(Python3Parser.COLON);
					this.state = 668;
					this.suite();
					}
					}
					this.state = 672;
					this._errHandler.sync(this);
					_la = this._input.LA(1);
				} while (_la === 22);
				this.state = 677;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la === 15) {
					{
					this.state = 674;
					this.match(Python3Parser.ELSE);
					this.state = 675;
					this.match(Python3Parser.COLON);
					this.state = 676;
					this.suite();
					}
				}

				this.state = 682;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la === 20) {
					{
					this.state = 679;
					this.match(Python3Parser.FINALLY);
					this.state = 680;
					this.match(Python3Parser.COLON);
					this.state = 681;
					this.suite();
					}
				}

				}
				break;
			case 20:
				{
				this.state = 684;
				this.match(Python3Parser.FINALLY);
				this.state = 685;
				this.match(Python3Parser.COLON);
				this.state = 686;
				this.suite();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public with_stmt(): With_stmtContext {
		let _localctx: With_stmtContext = new With_stmtContext(this._ctx, this.state);
		this.enterRule(_localctx, 92, Python3Parser.RULE_with_stmt);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 689;
			this.match(Python3Parser.WITH);
			this.state = 690;
			this.with_item();
			this.state = 695;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la === 54) {
				{
				{
				this.state = 691;
				this.match(Python3Parser.COMMA);
				this.state = 692;
				this.with_item();
				}
				}
				this.state = 697;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			this.state = 698;
			this.match(Python3Parser.COLON);
			this.state = 699;
			this.suite();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public with_item(): With_itemContext {
		let _localctx: With_itemContext = new With_itemContext(this._ctx, this.state);
		this.enterRule(_localctx, 94, Python3Parser.RULE_with_item);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 701;
			this.test();
			this.state = 704;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la === 9) {
				{
				this.state = 702;
				this.match(Python3Parser.AS);
				this.state = 703;
				this.expr();
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public except_clause(): Except_clauseContext {
		let _localctx: Except_clauseContext = new Except_clauseContext(this._ctx, this.state);
		this.enterRule(_localctx, 96, Python3Parser.RULE_except_clause);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 706;
			this.match(Python3Parser.EXCEPT);
			this.state = 712;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if ((((_la) & ~0x1F) === 0 && ((1 << _la) & ((1 << 1) | (1 << 2) | (1 << 23) | (1 << 26) | (1 << 28) | (1 << 29) | (1 << 30))) !== 0) || ((((_la - 38)) & ~0x1F) === 0 && ((1 << (_la - 38)) & ((1 << (38 - 38)) | (1 << (40 - 38)) | (1 << (50 - 38)) | (1 << (52 - 38)) | (1 << (59 - 38)) | (1 << (66 - 38)) | (1 << (67 - 38)))) !== 0) || _la === 71 || _la === 72) {
				{
				this.state = 707;
				this.test();
				this.state = 710;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la === 9) {
					{
					this.state = 708;
					this.match(Python3Parser.AS);
					this.state = 709;
					this.match(Python3Parser.NAME);
					}
				}

				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public suite(): SuiteContext {
		let _localctx: SuiteContext = new SuiteContext(this._ctx, this.state);
		this.enterRule(_localctx, 98, Python3Parser.RULE_suite);
		let _la: number;
		try {
			this.state = 724;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 1:
			case 2:
			case 5:
			case 6:
			case 7:
			case 8:
			case 10:
			case 11:
			case 12:
			case 23:
			case 26:
			case 28:
			case 29:
			case 30:
			case 32:
			case 33:
			case 34:
			case 35:
			case 36:
			case 38:
			case 40:
			case 50:
			case 51:
			case 52:
			case 59:
			case 66:
			case 67:
			case 71:
			case 72:
				this.enterOuterAlt(_localctx, 1);
				{
				this.state = 714;
				this.simple_stmt();
				}
				break;
			case 39:
				this.enterOuterAlt(_localctx, 2);
				{
				this.state = 715;
				this.match(Python3Parser.NEWLINE);
				this.state = 716;
				this.match(Python3Parser.INDENT);
				this.state = 718;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				do {
					{
					{
					this.state = 717;
					this.stmt();
					}
					}
					this.state = 720;
					this._errHandler.sync(this);
					_la = this._input.LA(1);
				} while ((((_la) & ~0x1F) === 0 && ((1 << _la) & ((1 << 1) | (1 << 2) | (1 << 4) | (1 << 5) | (1 << 6) | (1 << 7) | (1 << 8) | (1 << 10) | (1 << 11) | (1 << 12) | (1 << 13) | (1 << 16) | (1 << 17) | (1 << 19) | (1 << 21) | (1 << 23) | (1 << 26) | (1 << 28) | (1 << 29) | (1 << 30) | (1 << 31))) !== 0) || ((((_la - 32)) & ~0x1F) === 0 && ((1 << (_la - 32)) & ((1 << (32 - 32)) | (1 << (33 - 32)) | (1 << (34 - 32)) | (1 << (35 - 32)) | (1 << (36 - 32)) | (1 << (37 - 32)) | (1 << (38 - 32)) | (1 << (40 - 32)) | (1 << (50 - 32)) | (1 << (51 - 32)) | (1 << (52 - 32)) | (1 << (59 - 32)))) !== 0) || ((((_la - 66)) & ~0x1F) === 0 && ((1 << (_la - 66)) & ((1 << (66 - 66)) | (1 << (67 - 66)) | (1 << (71 - 66)) | (1 << (72 - 66)) | (1 << (81 - 66)))) !== 0));
				this.state = 722;
				this.match(Python3Parser.DEDENT);
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public test(): TestContext {
		let _localctx: TestContext = new TestContext(this._ctx, this.state);
		this.enterRule(_localctx, 100, Python3Parser.RULE_test);
		let _la: number;
		try {
			this.state = 735;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 1:
			case 2:
			case 26:
			case 28:
			case 29:
			case 30:
			case 38:
			case 40:
			case 50:
			case 52:
			case 59:
			case 66:
			case 67:
			case 71:
			case 72:
				this.enterOuterAlt(_localctx, 1);
				{
				this.state = 726;
				this.or_test();
				this.state = 732;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la === 13) {
					{
					this.state = 727;
					this.match(Python3Parser.IF);
					this.state = 728;
					this.or_test();
					this.state = 729;
					this.match(Python3Parser.ELSE);
					this.state = 730;
					this.test();
					}
				}

				}
				break;
			case 23:
				this.enterOuterAlt(_localctx, 2);
				{
				this.state = 734;
				this.lambdef();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public test_nocond(): Test_nocondContext {
		let _localctx: Test_nocondContext = new Test_nocondContext(this._ctx, this.state);
		this.enterRule(_localctx, 102, Python3Parser.RULE_test_nocond);
		try {
			this.state = 739;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 1:
			case 2:
			case 26:
			case 28:
			case 29:
			case 30:
			case 38:
			case 40:
			case 50:
			case 52:
			case 59:
			case 66:
			case 67:
			case 71:
			case 72:
				this.enterOuterAlt(_localctx, 1);
				{
				this.state = 737;
				this.or_test();
				}
				break;
			case 23:
				this.enterOuterAlt(_localctx, 2);
				{
				this.state = 738;
				this.lambdef_nocond();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public lambdef(): LambdefContext {
		let _localctx: LambdefContext = new LambdefContext(this._ctx, this.state);
		this.enterRule(_localctx, 104, Python3Parser.RULE_lambdef);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 741;
			this.match(Python3Parser.LAMBDA);
			this.state = 743;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (((((_la - 40)) & ~0x1F) === 0 && ((1 << (_la - 40)) & ((1 << (40 - 40)) | (1 << (51 - 40)) | (1 << (57 - 40)))) !== 0)) {
				{
				this.state = 742;
				this.varargslist();
				}
			}

			this.state = 745;
			this.match(Python3Parser.COLON);
			this.state = 746;
			this.test();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public lambdef_nocond(): Lambdef_nocondContext {
		let _localctx: Lambdef_nocondContext = new Lambdef_nocondContext(this._ctx, this.state);
		this.enterRule(_localctx, 106, Python3Parser.RULE_lambdef_nocond);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 748;
			this.match(Python3Parser.LAMBDA);
			this.state = 750;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (((((_la - 40)) & ~0x1F) === 0 && ((1 << (_la - 40)) & ((1 << (40 - 40)) | (1 << (51 - 40)) | (1 << (57 - 40)))) !== 0)) {
				{
				this.state = 749;
				this.varargslist();
				}
			}

			this.state = 752;
			this.match(Python3Parser.COLON);
			this.state = 753;
			this.test_nocond();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public or_test(): Or_testContext {
		let _localctx: Or_testContext = new Or_testContext(this._ctx, this.state);
		this.enterRule(_localctx, 108, Python3Parser.RULE_or_test);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 755;
			this.and_test();
			this.state = 760;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la === 24) {
				{
				{
				this.state = 756;
				this.match(Python3Parser.OR);
				this.state = 757;
				this.and_test();
				}
				}
				this.state = 762;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public and_test(): And_testContext {
		let _localctx: And_testContext = new And_testContext(this._ctx, this.state);
		this.enterRule(_localctx, 110, Python3Parser.RULE_and_test);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 763;
			this.not_test();
			this.state = 768;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la === 25) {
				{
				{
				this.state = 764;
				this.match(Python3Parser.AND);
				this.state = 765;
				this.not_test();
				}
				}
				this.state = 770;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public not_test(): Not_testContext {
		let _localctx: Not_testContext = new Not_testContext(this._ctx, this.state);
		this.enterRule(_localctx, 112, Python3Parser.RULE_not_test);
		try {
			this.state = 774;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 26:
				this.enterOuterAlt(_localctx, 1);
				{
				this.state = 771;
				this.match(Python3Parser.NOT);
				this.state = 772;
				this.not_test();
				}
				break;
			case 1:
			case 2:
			case 28:
			case 29:
			case 30:
			case 38:
			case 40:
			case 50:
			case 52:
			case 59:
			case 66:
			case 67:
			case 71:
			case 72:
				this.enterOuterAlt(_localctx, 2);
				{
				this.state = 773;
				this.comparison();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public comparison(): ComparisonContext {
		let _localctx: ComparisonContext = new ComparisonContext(this._ctx, this.state);
		this.enterRule(_localctx, 114, Python3Parser.RULE_comparison);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 776;
			this.expr();
			this.state = 782;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while ((((_la) & ~0x1F) === 0 && ((1 << _la) & ((1 << 18) | (1 << 26) | (1 << 27))) !== 0) || ((((_la - 74)) & ~0x1F) === 0 && ((1 << (_la - 74)) & ((1 << (74 - 74)) | (1 << (75 - 74)) | (1 << (76 - 74)) | (1 << (77 - 74)) | (1 << (78 - 74)) | (1 << (79 - 74)) | (1 << (80 - 74)))) !== 0)) {
				{
				{
				this.state = 777;
				this.comp_op();
				this.state = 778;
				this.expr();
				}
				}
				this.state = 784;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public comp_op(): Comp_opContext {
		let _localctx: Comp_opContext = new Comp_opContext(this._ctx, this.state);
		this.enterRule(_localctx, 116, Python3Parser.RULE_comp_op);
		try {
			this.state = 798;
			this._errHandler.sync(this);
			switch ( this.interpreter.adaptivePredict(this._input, 107, this._ctx) ) {
			case 1:
				this.enterOuterAlt(_localctx, 1);
				{
				this.state = 785;
				this.match(Python3Parser.LESS_THAN);
				}
				break;
			case 2:
				this.enterOuterAlt(_localctx, 2);
				{
				this.state = 786;
				this.match(Python3Parser.GREATER_THAN);
				}
				break;
			case 3:
				this.enterOuterAlt(_localctx, 3);
				{
				this.state = 787;
				this.match(Python3Parser.EQUALS);
				}
				break;
			case 4:
				this.enterOuterAlt(_localctx, 4);
				{
				this.state = 788;
				this.match(Python3Parser.GT_EQ);
				}
				break;
			case 5:
				this.enterOuterAlt(_localctx, 5);
				{
				this.state = 789;
				this.match(Python3Parser.LT_EQ);
				}
				break;
			case 6:
				this.enterOuterAlt(_localctx, 6);
				{
				this.state = 790;
				this.match(Python3Parser.NOT_EQ_1);
				}
				break;
			case 7:
				this.enterOuterAlt(_localctx, 7);
				{
				this.state = 791;
				this.match(Python3Parser.NOT_EQ_2);
				}
				break;
			case 8:
				this.enterOuterAlt(_localctx, 8);
				{
				this.state = 792;
				this.match(Python3Parser.IN);
				}
				break;
			case 9:
				this.enterOuterAlt(_localctx, 9);
				{
				this.state = 793;
				this.match(Python3Parser.NOT);
				this.state = 794;
				this.match(Python3Parser.IN);
				}
				break;
			case 10:
				this.enterOuterAlt(_localctx, 10);
				{
				this.state = 795;
				this.match(Python3Parser.IS);
				}
				break;
			case 11:
				this.enterOuterAlt(_localctx, 11);
				{
				this.state = 796;
				this.match(Python3Parser.IS);
				this.state = 797;
				this.match(Python3Parser.NOT);
				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public star_expr(): Star_exprContext {
		let _localctx: Star_exprContext = new Star_exprContext(this._ctx, this.state);
		this.enterRule(_localctx, 118, Python3Parser.RULE_star_expr);
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 800;
			this.match(Python3Parser.STAR);
			this.state = 801;
			this.expr();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public expr(): ExprContext {
		let _localctx: ExprContext = new ExprContext(this._ctx, this.state);
		this.enterRule(_localctx, 120, Python3Parser.RULE_expr);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 803;
			this.xor_expr();
			this.state = 808;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la === 61) {
				{
				{
				this.state = 804;
				this.match(Python3Parser.OR_OP);
				this.state = 805;
				this.xor_expr();
				}
				}
				this.state = 810;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public xor_expr(): Xor_exprContext {
		let _localctx: Xor_exprContext = new Xor_exprContext(this._ctx, this.state);
		this.enterRule(_localctx, 122, Python3Parser.RULE_xor_expr);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 811;
			this.and_expr();
			this.state = 816;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la === 62) {
				{
				{
				this.state = 812;
				this.match(Python3Parser.XOR);
				this.state = 813;
				this.and_expr();
				}
				}
				this.state = 818;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public and_expr(): And_exprContext {
		let _localctx: And_exprContext = new And_exprContext(this._ctx, this.state);
		this.enterRule(_localctx, 124, Python3Parser.RULE_and_expr);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 819;
			this.shift_expr();
			this.state = 824;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la === 63) {
				{
				{
				this.state = 820;
				this.match(Python3Parser.AND_OP);
				this.state = 821;
				this.shift_expr();
				}
				}
				this.state = 826;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public shift_expr(): Shift_exprContext {
		let _localctx: Shift_exprContext = new Shift_exprContext(this._ctx, this.state);
		this.enterRule(_localctx, 126, Python3Parser.RULE_shift_expr);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 827;
			this.arith_expr();
			this.state = 832;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la === 64 || _la === 65) {
				{
				{
				this.state = 828;
				_la = this._input.LA(1);
				if (!(_la === 64 || _la === 65)) {
				this._errHandler.recoverInline(this);
				} else {
					if (this._input.LA(1) === Token.EOF) {
						this.matchedEOF = true;
					}

					this._errHandler.reportMatch(this);
					this.consume();
				}
				this.state = 829;
				this.arith_expr();
				}
				}
				this.state = 834;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public arith_expr(): Arith_exprContext {
		let _localctx: Arith_exprContext = new Arith_exprContext(this._ctx, this.state);
		this.enterRule(_localctx, 128, Python3Parser.RULE_arith_expr);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 835;
			this.term();
			this.state = 840;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (_la === 66 || _la === 67) {
				{
				{
				this.state = 836;
				_la = this._input.LA(1);
				if (!(_la === 66 || _la === 67)) {
				this._errHandler.recoverInline(this);
				} else {
					if (this._input.LA(1) === Token.EOF) {
						this.matchedEOF = true;
					}

					this._errHandler.reportMatch(this);
					this.consume();
				}
				this.state = 837;
				this.term();
				}
				}
				this.state = 842;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public term(): TermContext {
		let _localctx: TermContext = new TermContext(this._ctx, this.state);
		this.enterRule(_localctx, 130, Python3Parser.RULE_term);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 843;
			this.factor();
			this.state = 848;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (((((_la - 51)) & ~0x1F) === 0 && ((1 << (_la - 51)) & ((1 << (51 - 51)) | (1 << (68 - 51)) | (1 << (69 - 51)) | (1 << (70 - 51)) | (1 << (81 - 51)))) !== 0)) {
				{
				{
				this.state = 844;
				_la = this._input.LA(1);
				if (!(((((_la - 51)) & ~0x1F) === 0 && ((1 << (_la - 51)) & ((1 << (51 - 51)) | (1 << (68 - 51)) | (1 << (69 - 51)) | (1 << (70 - 51)) | (1 << (81 - 51)))) !== 0))) {
				this._errHandler.recoverInline(this);
				} else {
					if (this._input.LA(1) === Token.EOF) {
						this.matchedEOF = true;
					}

					this._errHandler.reportMatch(this);
					this.consume();
				}
				this.state = 845;
				this.factor();
				}
				}
				this.state = 850;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public factor(): FactorContext {
		let _localctx: FactorContext = new FactorContext(this._ctx, this.state);
		this.enterRule(_localctx, 132, Python3Parser.RULE_factor);
		let _la: number;
		try {
			this.state = 854;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 66:
			case 67:
			case 71:
				this.enterOuterAlt(_localctx, 1);
				{
				this.state = 851;
				_la = this._input.LA(1);
				if (!(((((_la - 66)) & ~0x1F) === 0 && ((1 << (_la - 66)) & ((1 << (66 - 66)) | (1 << (67 - 66)) | (1 << (71 - 66)))) !== 0))) {
				this._errHandler.recoverInline(this);
				} else {
					if (this._input.LA(1) === Token.EOF) {
						this.matchedEOF = true;
					}

					this._errHandler.reportMatch(this);
					this.consume();
				}
				this.state = 852;
				this.factor();
				}
				break;
			case 1:
			case 2:
			case 28:
			case 29:
			case 30:
			case 38:
			case 40:
			case 50:
			case 52:
			case 59:
			case 72:
				this.enterOuterAlt(_localctx, 2);
				{
				this.state = 853;
				this.power();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public power(): PowerContext {
		let _localctx: PowerContext = new PowerContext(this._ctx, this.state);
		this.enterRule(_localctx, 134, Python3Parser.RULE_power);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 856;
			this.atom_expr();
			this.state = 859;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la === 57) {
				{
				this.state = 857;
				this.match(Python3Parser.POWER);
				this.state = 858;
				this.factor();
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public atom_expr(): Atom_exprContext {
		let _localctx: Atom_exprContext = new Atom_exprContext(this._ctx, this.state);
		this.enterRule(_localctx, 136, Python3Parser.RULE_atom_expr);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 862;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la === 38) {
				{
				this.state = 861;
				this.match(Python3Parser.AWAIT);
				}
			}

			this.state = 864;
			this.atom();
			this.state = 868;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			while (((((_la - 49)) & ~0x1F) === 0 && ((1 << (_la - 49)) & ((1 << (49 - 49)) | (1 << (52 - 49)) | (1 << (59 - 49)))) !== 0)) {
				{
				{
				this.state = 865;
				this.trailer();
				}
				}
				this.state = 870;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public atom(): AtomContext {
		let _localctx: AtomContext = new AtomContext(this._ctx, this.state);
		this.enterRule(_localctx, 138, Python3Parser.RULE_atom);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 898;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 52:
				{
				this.state = 871;
				this.match(Python3Parser.OPEN_PAREN);
				this.state = 874;
				this._errHandler.sync(this);
				switch (this._input.LA(1)) {
				case 32:
					{
					this.state = 872;
					this.yield_expr();
					}
					break;
				case 1:
				case 2:
				case 23:
				case 26:
				case 28:
				case 29:
				case 30:
				case 38:
				case 40:
				case 50:
				case 51:
				case 52:
				case 59:
				case 66:
				case 67:
				case 71:
				case 72:
					{
					this.state = 873;
					this.testlist_comp();
					}
					break;
				case 53:
					break;
				default:
					break;
				}
				this.state = 876;
				this.match(Python3Parser.CLOSE_PAREN);
				}
				break;
			case 59:
				{
				this.state = 877;
				this.match(Python3Parser.OPEN_BRACK);
				this.state = 879;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if ((((_la) & ~0x1F) === 0 && ((1 << _la) & ((1 << 1) | (1 << 2) | (1 << 23) | (1 << 26) | (1 << 28) | (1 << 29) | (1 << 30))) !== 0) || ((((_la - 38)) & ~0x1F) === 0 && ((1 << (_la - 38)) & ((1 << (38 - 38)) | (1 << (40 - 38)) | (1 << (50 - 38)) | (1 << (51 - 38)) | (1 << (52 - 38)) | (1 << (59 - 38)) | (1 << (66 - 38)) | (1 << (67 - 38)))) !== 0) || _la === 71 || _la === 72) {
					{
					this.state = 878;
					this.testlist_comp();
					}
				}

				this.state = 881;
				this.match(Python3Parser.CLOSE_BRACK);
				}
				break;
			case 72:
				{
				this.state = 882;
				this.match(Python3Parser.OPEN_BRACE);
				this.state = 884;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if ((((_la) & ~0x1F) === 0 && ((1 << _la) & ((1 << 1) | (1 << 2) | (1 << 23) | (1 << 26) | (1 << 28) | (1 << 29) | (1 << 30))) !== 0) || ((((_la - 38)) & ~0x1F) === 0 && ((1 << (_la - 38)) & ((1 << (38 - 38)) | (1 << (40 - 38)) | (1 << (50 - 38)) | (1 << (51 - 38)) | (1 << (52 - 38)) | (1 << (57 - 38)) | (1 << (59 - 38)) | (1 << (66 - 38)) | (1 << (67 - 38)))) !== 0) || _la === 71 || _la === 72) {
					{
					this.state = 883;
					this.dictorsetmaker();
					}
				}

				this.state = 886;
				this.match(Python3Parser.CLOSE_BRACE);
				}
				break;
			case 40:
				{
				this.state = 887;
				this.match(Python3Parser.NAME);
				}
				break;
			case 2:
				{
				this.state = 888;
				this.match(Python3Parser.NUMBER);
				}
				break;
			case 1:
				{
				this.state = 890;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				do {
					{
					{
					this.state = 889;
					this.match(Python3Parser.STRING);
					}
					}
					this.state = 892;
					this._errHandler.sync(this);
					_la = this._input.LA(1);
				} while (_la === 1);
				}
				break;
			case 50:
				{
				this.state = 894;
				this.match(Python3Parser.ELLIPSIS);
				}
				break;
			case 28:
				{
				this.state = 895;
				this.match(Python3Parser.NONE);
				}
				break;
			case 29:
				{
				this.state = 896;
				this.match(Python3Parser.TRUE);
				}
				break;
			case 30:
				{
				this.state = 897;
				this.match(Python3Parser.FALSE);
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public testlist_comp(): Testlist_compContext {
		let _localctx: Testlist_compContext = new Testlist_compContext(this._ctx, this.state);
		this.enterRule(_localctx, 140, Python3Parser.RULE_testlist_comp);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 902;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 1:
			case 2:
			case 23:
			case 26:
			case 28:
			case 29:
			case 30:
			case 38:
			case 40:
			case 50:
			case 52:
			case 59:
			case 66:
			case 67:
			case 71:
			case 72:
				{
				this.state = 900;
				this.test();
				}
				break;
			case 51:
				{
				this.state = 901;
				this.star_expr();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
			this.state = 918;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 17:
			case 37:
				{
				this.state = 904;
				this.comp_for();
				}
				break;
			case 53:
			case 54:
			case 60:
				{
				this.state = 912;
				this._errHandler.sync(this);
				_alt = this.interpreter.adaptivePredict(this._input, 125, this._ctx);
				while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
					if (_alt === 1) {
						{
						{
						this.state = 905;
						this.match(Python3Parser.COMMA);
						this.state = 908;
						this._errHandler.sync(this);
						switch (this._input.LA(1)) {
						case 1:
						case 2:
						case 23:
						case 26:
						case 28:
						case 29:
						case 30:
						case 38:
						case 40:
						case 50:
						case 52:
						case 59:
						case 66:
						case 67:
						case 71:
						case 72:
							{
							this.state = 906;
							this.test();
							}
							break;
						case 51:
							{
							this.state = 907;
							this.star_expr();
							}
							break;
						default:
							throw new NoViableAltException(this);
						}
						}
						}
					}
					this.state = 914;
					this._errHandler.sync(this);
					_alt = this.interpreter.adaptivePredict(this._input, 125, this._ctx);
				}
				this.state = 916;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la === 54) {
					{
					this.state = 915;
					this.match(Python3Parser.COMMA);
					}
				}

				}
				break;
			default:
				throw new NoViableAltException(this);
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public trailer(): TrailerContext {
		let _localctx: TrailerContext = new TrailerContext(this._ctx, this.state);
		this.enterRule(_localctx, 142, Python3Parser.RULE_trailer);
		let _la: number;
		try {
			this.state = 931;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 52:
				this.enterOuterAlt(_localctx, 1);
				{
				this.state = 920;
				this.match(Python3Parser.OPEN_PAREN);
				this.state = 922;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if ((((_la) & ~0x1F) === 0 && ((1 << _la) & ((1 << 1) | (1 << 2) | (1 << 23) | (1 << 26) | (1 << 28) | (1 << 29) | (1 << 30))) !== 0) || ((((_la - 38)) & ~0x1F) === 0 && ((1 << (_la - 38)) & ((1 << (38 - 38)) | (1 << (40 - 38)) | (1 << (50 - 38)) | (1 << (51 - 38)) | (1 << (52 - 38)) | (1 << (57 - 38)) | (1 << (59 - 38)) | (1 << (66 - 38)) | (1 << (67 - 38)))) !== 0) || _la === 71 || _la === 72) {
					{
					this.state = 921;
					this.arglist();
					}
				}

				this.state = 924;
				this.match(Python3Parser.CLOSE_PAREN);
				}
				break;
			case 59:
				this.enterOuterAlt(_localctx, 2);
				{
				this.state = 925;
				this.match(Python3Parser.OPEN_BRACK);
				this.state = 926;
				this.subscriptlist();
				this.state = 927;
				this.match(Python3Parser.CLOSE_BRACK);
				}
				break;
			case 49:
				this.enterOuterAlt(_localctx, 3);
				{
				this.state = 929;
				this.match(Python3Parser.DOT);
				this.state = 930;
				this.match(Python3Parser.NAME);
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public subscriptlist(): SubscriptlistContext {
		let _localctx: SubscriptlistContext = new SubscriptlistContext(this._ctx, this.state);
		this.enterRule(_localctx, 144, Python3Parser.RULE_subscriptlist);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 933;
			this.subscript();
			this.state = 938;
			this._errHandler.sync(this);
			_alt = this.interpreter.adaptivePredict(this._input, 130, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 934;
					this.match(Python3Parser.COMMA);
					this.state = 935;
					this.subscript();
					}
					}
				}
				this.state = 940;
				this._errHandler.sync(this);
				_alt = this.interpreter.adaptivePredict(this._input, 130, this._ctx);
			}
			this.state = 942;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la === 54) {
				{
				this.state = 941;
				this.match(Python3Parser.COMMA);
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public subscript(): SubscriptContext {
		let _localctx: SubscriptContext = new SubscriptContext(this._ctx, this.state);
		this.enterRule(_localctx, 146, Python3Parser.RULE_subscript);
		let _la: number;
		try {
			this.state = 955;
			this._errHandler.sync(this);
			switch ( this.interpreter.adaptivePredict(this._input, 135, this._ctx) ) {
			case 1:
				this.enterOuterAlt(_localctx, 1);
				{
				this.state = 944;
				this.test();
				}
				break;
			case 2:
				this.enterOuterAlt(_localctx, 2);
				{
				this.state = 946;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if ((((_la) & ~0x1F) === 0 && ((1 << _la) & ((1 << 1) | (1 << 2) | (1 << 23) | (1 << 26) | (1 << 28) | (1 << 29) | (1 << 30))) !== 0) || ((((_la - 38)) & ~0x1F) === 0 && ((1 << (_la - 38)) & ((1 << (38 - 38)) | (1 << (40 - 38)) | (1 << (50 - 38)) | (1 << (52 - 38)) | (1 << (59 - 38)) | (1 << (66 - 38)) | (1 << (67 - 38)))) !== 0) || _la === 71 || _la === 72) {
					{
					this.state = 945;
					this.test();
					}
				}

				this.state = 948;
				this.match(Python3Parser.COLON);
				this.state = 950;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if ((((_la) & ~0x1F) === 0 && ((1 << _la) & ((1 << 1) | (1 << 2) | (1 << 23) | (1 << 26) | (1 << 28) | (1 << 29) | (1 << 30))) !== 0) || ((((_la - 38)) & ~0x1F) === 0 && ((1 << (_la - 38)) & ((1 << (38 - 38)) | (1 << (40 - 38)) | (1 << (50 - 38)) | (1 << (52 - 38)) | (1 << (59 - 38)) | (1 << (66 - 38)) | (1 << (67 - 38)))) !== 0) || _la === 71 || _la === 72) {
					{
					this.state = 949;
					this.test();
					}
				}

				this.state = 953;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la === 55) {
					{
					this.state = 952;
					this.sliceop();
					}
				}

				}
				break;
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public sliceop(): SliceopContext {
		let _localctx: SliceopContext = new SliceopContext(this._ctx, this.state);
		this.enterRule(_localctx, 148, Python3Parser.RULE_sliceop);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 957;
			this.match(Python3Parser.COLON);
			this.state = 959;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if ((((_la) & ~0x1F) === 0 && ((1 << _la) & ((1 << 1) | (1 << 2) | (1 << 23) | (1 << 26) | (1 << 28) | (1 << 29) | (1 << 30))) !== 0) || ((((_la - 38)) & ~0x1F) === 0 && ((1 << (_la - 38)) & ((1 << (38 - 38)) | (1 << (40 - 38)) | (1 << (50 - 38)) | (1 << (52 - 38)) | (1 << (59 - 38)) | (1 << (66 - 38)) | (1 << (67 - 38)))) !== 0) || _la === 71 || _la === 72) {
				{
				this.state = 958;
				this.test();
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public exprlist(): ExprlistContext {
		let _localctx: ExprlistContext = new ExprlistContext(this._ctx, this.state);
		this.enterRule(_localctx, 150, Python3Parser.RULE_exprlist);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 963;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 1:
			case 2:
			case 28:
			case 29:
			case 30:
			case 38:
			case 40:
			case 50:
			case 52:
			case 59:
			case 66:
			case 67:
			case 71:
			case 72:
				{
				this.state = 961;
				this.expr();
				}
				break;
			case 51:
				{
				this.state = 962;
				this.star_expr();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
			this.state = 972;
			this._errHandler.sync(this);
			_alt = this.interpreter.adaptivePredict(this._input, 139, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 965;
					this.match(Python3Parser.COMMA);
					this.state = 968;
					this._errHandler.sync(this);
					switch (this._input.LA(1)) {
					case 1:
					case 2:
					case 28:
					case 29:
					case 30:
					case 38:
					case 40:
					case 50:
					case 52:
					case 59:
					case 66:
					case 67:
					case 71:
					case 72:
						{
						this.state = 966;
						this.expr();
						}
						break;
					case 51:
						{
						this.state = 967;
						this.star_expr();
						}
						break;
					default:
						throw new NoViableAltException(this);
					}
					}
					}
				}
				this.state = 974;
				this._errHandler.sync(this);
				_alt = this.interpreter.adaptivePredict(this._input, 139, this._ctx);
			}
			this.state = 976;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la === 54) {
				{
				this.state = 975;
				this.match(Python3Parser.COMMA);
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public testlist(): TestlistContext {
		let _localctx: TestlistContext = new TestlistContext(this._ctx, this.state);
		this.enterRule(_localctx, 152, Python3Parser.RULE_testlist);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 978;
			this.test();
			this.state = 983;
			this._errHandler.sync(this);
			_alt = this.interpreter.adaptivePredict(this._input, 141, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 979;
					this.match(Python3Parser.COMMA);
					this.state = 980;
					this.test();
					}
					}
				}
				this.state = 985;
				this._errHandler.sync(this);
				_alt = this.interpreter.adaptivePredict(this._input, 141, this._ctx);
			}
			this.state = 987;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la === 54) {
				{
				this.state = 986;
				this.match(Python3Parser.COMMA);
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public dictorsetmaker(): DictorsetmakerContext {
		let _localctx: DictorsetmakerContext = new DictorsetmakerContext(this._ctx, this.state);
		this.enterRule(_localctx, 154, Python3Parser.RULE_dictorsetmaker);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 1037;
			this._errHandler.sync(this);
			switch ( this.interpreter.adaptivePredict(this._input, 153, this._ctx) ) {
			case 1:
				{
				{
				this.state = 995;
				this._errHandler.sync(this);
				switch (this._input.LA(1)) {
				case 1:
				case 2:
				case 23:
				case 26:
				case 28:
				case 29:
				case 30:
				case 38:
				case 40:
				case 50:
				case 52:
				case 59:
				case 66:
				case 67:
				case 71:
				case 72:
					{
					this.state = 989;
					this.test();
					this.state = 990;
					this.match(Python3Parser.COLON);
					this.state = 991;
					this.test();
					}
					break;
				case 57:
					{
					this.state = 993;
					this.match(Python3Parser.POWER);
					this.state = 994;
					this.expr();
					}
					break;
				default:
					throw new NoViableAltException(this);
				}
				this.state = 1015;
				this._errHandler.sync(this);
				switch (this._input.LA(1)) {
				case 17:
				case 37:
					{
					this.state = 997;
					this.comp_for();
					}
					break;
				case 54:
				case 73:
					{
					this.state = 1009;
					this._errHandler.sync(this);
					_alt = this.interpreter.adaptivePredict(this._input, 145, this._ctx);
					while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
						if (_alt === 1) {
							{
							{
							this.state = 998;
							this.match(Python3Parser.COMMA);
							this.state = 1005;
							this._errHandler.sync(this);
							switch (this._input.LA(1)) {
							case 1:
							case 2:
							case 23:
							case 26:
							case 28:
							case 29:
							case 30:
							case 38:
							case 40:
							case 50:
							case 52:
							case 59:
							case 66:
							case 67:
							case 71:
							case 72:
								{
								this.state = 999;
								this.test();
								this.state = 1000;
								this.match(Python3Parser.COLON);
								this.state = 1001;
								this.test();
								}
								break;
							case 57:
								{
								this.state = 1003;
								this.match(Python3Parser.POWER);
								this.state = 1004;
								this.expr();
								}
								break;
							default:
								throw new NoViableAltException(this);
							}
							}
							}
						}
						this.state = 1011;
						this._errHandler.sync(this);
						_alt = this.interpreter.adaptivePredict(this._input, 145, this._ctx);
					}
					this.state = 1013;
					this._errHandler.sync(this);
					_la = this._input.LA(1);
					if (_la === 54) {
						{
						this.state = 1012;
						this.match(Python3Parser.COMMA);
						}
					}

					}
					break;
				default:
					throw new NoViableAltException(this);
				}
				}
				}
				break;
			case 2:
				{
				{
				this.state = 1019;
				this._errHandler.sync(this);
				switch (this._input.LA(1)) {
				case 1:
				case 2:
				case 23:
				case 26:
				case 28:
				case 29:
				case 30:
				case 38:
				case 40:
				case 50:
				case 52:
				case 59:
				case 66:
				case 67:
				case 71:
				case 72:
					{
					this.state = 1017;
					this.test();
					}
					break;
				case 51:
					{
					this.state = 1018;
					this.star_expr();
					}
					break;
				default:
					throw new NoViableAltException(this);
				}
				this.state = 1035;
				this._errHandler.sync(this);
				switch (this._input.LA(1)) {
				case 17:
				case 37:
					{
					this.state = 1021;
					this.comp_for();
					}
					break;
				case 54:
				case 73:
					{
					this.state = 1029;
					this._errHandler.sync(this);
					_alt = this.interpreter.adaptivePredict(this._input, 150, this._ctx);
					while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
						if (_alt === 1) {
							{
							{
							this.state = 1022;
							this.match(Python3Parser.COMMA);
							this.state = 1025;
							this._errHandler.sync(this);
							switch (this._input.LA(1)) {
							case 1:
							case 2:
							case 23:
							case 26:
							case 28:
							case 29:
							case 30:
							case 38:
							case 40:
							case 50:
							case 52:
							case 59:
							case 66:
							case 67:
							case 71:
							case 72:
								{
								this.state = 1023;
								this.test();
								}
								break;
							case 51:
								{
								this.state = 1024;
								this.star_expr();
								}
								break;
							default:
								throw new NoViableAltException(this);
							}
							}
							}
						}
						this.state = 1031;
						this._errHandler.sync(this);
						_alt = this.interpreter.adaptivePredict(this._input, 150, this._ctx);
					}
					this.state = 1033;
					this._errHandler.sync(this);
					_la = this._input.LA(1);
					if (_la === 54) {
						{
						this.state = 1032;
						this.match(Python3Parser.COMMA);
						}
					}

					}
					break;
				default:
					throw new NoViableAltException(this);
				}
				}
				}
				break;
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public classdef(): ClassdefContext {
		let _localctx: ClassdefContext = new ClassdefContext(this._ctx, this.state);
		this.enterRule(_localctx, 156, Python3Parser.RULE_classdef);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 1039;
			this.match(Python3Parser.CLASS);
			this.state = 1040;
			this.match(Python3Parser.NAME);
			this.state = 1046;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la === 52) {
				{
				this.state = 1041;
				this.match(Python3Parser.OPEN_PAREN);
				this.state = 1043;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if ((((_la) & ~0x1F) === 0 && ((1 << _la) & ((1 << 1) | (1 << 2) | (1 << 23) | (1 << 26) | (1 << 28) | (1 << 29) | (1 << 30))) !== 0) || ((((_la - 38)) & ~0x1F) === 0 && ((1 << (_la - 38)) & ((1 << (38 - 38)) | (1 << (40 - 38)) | (1 << (50 - 38)) | (1 << (51 - 38)) | (1 << (52 - 38)) | (1 << (57 - 38)) | (1 << (59 - 38)) | (1 << (66 - 38)) | (1 << (67 - 38)))) !== 0) || _la === 71 || _la === 72) {
					{
					this.state = 1042;
					this.arglist();
					}
				}

				this.state = 1045;
				this.match(Python3Parser.CLOSE_PAREN);
				}
			}

			this.state = 1048;
			this.match(Python3Parser.COLON);
			this.state = 1049;
			this.suite();
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public arglist(): ArglistContext {
		let _localctx: ArglistContext = new ArglistContext(this._ctx, this.state);
		this.enterRule(_localctx, 158, Python3Parser.RULE_arglist);
		let _la: number;
		try {
			let _alt: number;
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 1051;
			this.argument();
			this.state = 1056;
			this._errHandler.sync(this);
			_alt = this.interpreter.adaptivePredict(this._input, 156, this._ctx);
			while (_alt !== 2 && _alt !== ATN.INVALID_ALT_NUMBER) {
				if (_alt === 1) {
					{
					{
					this.state = 1052;
					this.match(Python3Parser.COMMA);
					this.state = 1053;
					this.argument();
					}
					}
				}
				this.state = 1058;
				this._errHandler.sync(this);
				_alt = this.interpreter.adaptivePredict(this._input, 156, this._ctx);
			}
			this.state = 1060;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la === 54) {
				{
				this.state = 1059;
				this.match(Python3Parser.COMMA);
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public argument(): ArgumentContext {
		let _localctx: ArgumentContext = new ArgumentContext(this._ctx, this.state);
		this.enterRule(_localctx, 160, Python3Parser.RULE_argument);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 1074;
			this._errHandler.sync(this);
			switch ( this.interpreter.adaptivePredict(this._input, 159, this._ctx) ) {
			case 1:
				{
				this.state = 1062;
				this.test();
				this.state = 1064;
				this._errHandler.sync(this);
				_la = this._input.LA(1);
				if (_la === 17 || _la === 37) {
					{
					this.state = 1063;
					this.comp_for();
					}
				}

				}
				break;
			case 2:
				{
				this.state = 1066;
				this.test();
				this.state = 1067;
				this.match(Python3Parser.ASSIGN);
				this.state = 1068;
				this.test();
				}
				break;
			case 3:
				{
				this.state = 1070;
				this.match(Python3Parser.POWER);
				this.state = 1071;
				this.test();
				}
				break;
			case 4:
				{
				this.state = 1072;
				this.match(Python3Parser.STAR);
				this.state = 1073;
				this.test();
				}
				break;
			}
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public comp_iter(): Comp_iterContext {
		let _localctx: Comp_iterContext = new Comp_iterContext(this._ctx, this.state);
		this.enterRule(_localctx, 162, Python3Parser.RULE_comp_iter);
		try {
			this.state = 1078;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 17:
			case 37:
				this.enterOuterAlt(_localctx, 1);
				{
				this.state = 1076;
				this.comp_for();
				}
				break;
			case 13:
				this.enterOuterAlt(_localctx, 2);
				{
				this.state = 1077;
				this.comp_if();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public comp_for(): Comp_forContext {
		let _localctx: Comp_forContext = new Comp_forContext(this._ctx, this.state);
		this.enterRule(_localctx, 164, Python3Parser.RULE_comp_for);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 1081;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (_la === 37) {
				{
				this.state = 1080;
				this.match(Python3Parser.ASYNC);
				}
			}

			this.state = 1083;
			this.match(Python3Parser.FOR);
			this.state = 1084;
			this.exprlist();
			this.state = 1085;
			this.match(Python3Parser.IN);
			this.state = 1086;
			this.or_test();
			this.state = 1088;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (((((_la - 13)) & ~0x1F) === 0 && ((1 << (_la - 13)) & ((1 << (13 - 13)) | (1 << (17 - 13)) | (1 << (37 - 13)))) !== 0)) {
				{
				this.state = 1087;
				this.comp_iter();
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public comp_if(): Comp_ifContext {
		let _localctx: Comp_ifContext = new Comp_ifContext(this._ctx, this.state);
		this.enterRule(_localctx, 166, Python3Parser.RULE_comp_if);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 1090;
			this.match(Python3Parser.IF);
			this.state = 1091;
			this.test_nocond();
			this.state = 1093;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if (((((_la - 13)) & ~0x1F) === 0 && ((1 << (_la - 13)) & ((1 << (13 - 13)) | (1 << (17 - 13)) | (1 << (37 - 13)))) !== 0)) {
				{
				this.state = 1092;
				this.comp_iter();
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public encoding_decl(): Encoding_declContext {
		let _localctx: Encoding_declContext = new Encoding_declContext(this._ctx, this.state);
		this.enterRule(_localctx, 168, Python3Parser.RULE_encoding_decl);
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 1095;
			this.match(Python3Parser.NAME);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public yield_expr(): Yield_exprContext {
		let _localctx: Yield_exprContext = new Yield_exprContext(this._ctx, this.state);
		this.enterRule(_localctx, 170, Python3Parser.RULE_yield_expr);
		let _la: number;
		try {
			this.enterOuterAlt(_localctx, 1);
			{
			this.state = 1097;
			this.match(Python3Parser.YIELD);
			this.state = 1099;
			this._errHandler.sync(this);
			_la = this._input.LA(1);
			if ((((_la) & ~0x1F) === 0 && ((1 << _la) & ((1 << 1) | (1 << 2) | (1 << 7) | (1 << 23) | (1 << 26) | (1 << 28) | (1 << 29) | (1 << 30))) !== 0) || ((((_la - 38)) & ~0x1F) === 0 && ((1 << (_la - 38)) & ((1 << (38 - 38)) | (1 << (40 - 38)) | (1 << (50 - 38)) | (1 << (52 - 38)) | (1 << (59 - 38)) | (1 << (66 - 38)) | (1 << (67 - 38)))) !== 0) || _la === 71 || _la === 72) {
				{
				this.state = 1098;
				this.yield_arg();
				}
			}

			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}
	// @RuleVersion(0)
	public yield_arg(): Yield_argContext {
		let _localctx: Yield_argContext = new Yield_argContext(this._ctx, this.state);
		this.enterRule(_localctx, 172, Python3Parser.RULE_yield_arg);
		try {
			this.state = 1104;
			this._errHandler.sync(this);
			switch (this._input.LA(1)) {
			case 7:
				this.enterOuterAlt(_localctx, 1);
				{
				this.state = 1101;
				this.match(Python3Parser.FROM);
				this.state = 1102;
				this.test();
				}
				break;
			case 1:
			case 2:
			case 23:
			case 26:
			case 28:
			case 29:
			case 30:
			case 38:
			case 40:
			case 50:
			case 52:
			case 59:
			case 66:
			case 67:
			case 71:
			case 72:
				this.enterOuterAlt(_localctx, 2);
				{
				this.state = 1103;
				this.testlist();
				}
				break;
			default:
				throw new NoViableAltException(this);
			}
		}
		catch (re) {
			if (re instanceof RecognitionException) {
				_localctx.exception = re;
				this._errHandler.reportError(this, re);
				this._errHandler.recover(this, re);
			} else {
				throw re;
			}
		}
		finally {
			this.exitRule();
		}
		return _localctx;
	}

	public static readonly _serializedATN: number[] = [
		4,1,99,1107,2,0,7,0,2,1,7,1,2,2,7,2,2,3,7,3,2,4,7,4,2,5,7,5,2,6,7,6,2,
		7,7,7,2,8,7,8,2,9,7,9,2,10,7,10,2,11,7,11,2,12,7,12,2,13,7,13,2,14,7,14,
		2,15,7,15,2,16,7,16,2,17,7,17,2,18,7,18,2,19,7,19,2,20,7,20,2,21,7,21,
		2,22,7,22,2,23,7,23,2,24,7,24,2,25,7,25,2,26,7,26,2,27,7,27,2,28,7,28,
		2,29,7,29,2,30,7,30,2,31,7,31,2,32,7,32,2,33,7,33,2,34,7,34,2,35,7,35,
		2,36,7,36,2,37,7,37,2,38,7,38,2,39,7,39,2,40,7,40,2,41,7,41,2,42,7,42,
		2,43,7,43,2,44,7,44,2,45,7,45,2,46,7,46,2,47,7,47,2,48,7,48,2,49,7,49,
		2,50,7,50,2,51,7,51,2,52,7,52,2,53,7,53,2,54,7,54,2,55,7,55,2,56,7,56,
		2,57,7,57,2,58,7,58,2,59,7,59,2,60,7,60,2,61,7,61,2,62,7,62,2,63,7,63,
		2,64,7,64,2,65,7,65,2,66,7,66,2,67,7,67,2,68,7,68,2,69,7,69,2,70,7,70,
		2,71,7,71,2,72,7,72,2,73,7,73,2,74,7,74,2,75,7,75,2,76,7,76,2,77,7,77,
		2,78,7,78,2,79,7,79,2,80,7,80,2,81,7,81,2,82,7,82,2,83,7,83,2,84,7,84,
		2,85,7,85,2,86,7,86,1,0,1,0,1,0,1,0,1,0,3,0,180,8,0,1,1,1,1,5,1,184,8,
		1,10,1,12,1,187,9,1,1,1,1,1,1,2,1,2,5,2,193,8,2,10,2,12,2,196,9,2,1,2,
		1,2,1,3,1,3,1,3,1,3,3,3,204,8,3,1,3,3,3,207,8,3,1,3,1,3,1,4,4,4,212,8,
		4,11,4,12,4,213,1,5,1,5,1,5,1,5,3,5,220,8,5,1,6,1,6,1,6,1,7,1,7,1,7,1,
		7,1,7,3,7,230,8,7,1,7,1,7,1,7,1,8,1,8,3,8,237,8,8,1,8,1,8,1,9,1,9,1,9,
		3,9,244,8,9,1,9,1,9,1,9,1,9,3,9,250,8,9,5,9,252,8,9,10,9,12,9,255,9,9,
		1,9,1,9,1,9,3,9,260,8,9,1,9,1,9,1,9,1,9,3,9,266,8,9,5,9,268,8,9,10,9,12,
		9,271,9,9,1,9,1,9,1,9,1,9,3,9,277,8,9,3,9,279,8,9,3,9,281,8,9,1,9,1,9,
		1,9,3,9,286,8,9,3,9,288,8,9,3,9,290,8,9,1,9,1,9,3,9,294,8,9,1,9,1,9,1,
		9,1,9,3,9,300,8,9,5,9,302,8,9,10,9,12,9,305,9,9,1,9,1,9,1,9,1,9,3,9,311,
		8,9,3,9,313,8,9,3,9,315,8,9,1,9,1,9,1,9,3,9,320,8,9,3,9,322,8,9,1,10,1,
		10,1,10,3,10,327,8,10,1,11,1,11,1,11,3,11,332,8,11,1,11,1,11,1,11,1,11,
		3,11,338,8,11,5,11,340,8,11,10,11,12,11,343,9,11,1,11,1,11,1,11,3,11,348,
		8,11,1,11,1,11,1,11,1,11,3,11,354,8,11,5,11,356,8,11,10,11,12,11,359,9,
		11,1,11,1,11,1,11,1,11,3,11,365,8,11,3,11,367,8,11,3,11,369,8,11,1,11,
		1,11,1,11,3,11,374,8,11,3,11,376,8,11,3,11,378,8,11,1,11,1,11,3,11,382,
		8,11,1,11,1,11,1,11,1,11,3,11,388,8,11,5,11,390,8,11,10,11,12,11,393,9,
		11,1,11,1,11,1,11,1,11,3,11,399,8,11,3,11,401,8,11,3,11,403,8,11,1,11,
		1,11,1,11,3,11,408,8,11,3,11,410,8,11,1,12,1,12,1,13,1,13,3,13,416,8,13,
		1,14,1,14,1,14,5,14,421,8,14,10,14,12,14,424,9,14,1,14,3,14,427,8,14,1,
		14,1,14,1,15,1,15,1,15,1,15,1,15,1,15,1,15,1,15,3,15,439,8,15,1,16,1,16,
		1,16,1,16,1,16,3,16,446,8,16,1,16,3,16,449,8,16,1,17,1,17,1,17,3,17,454,
		8,17,5,17,456,8,17,10,17,12,17,459,9,17,1,18,1,18,1,18,1,18,3,18,465,8,
		18,1,19,1,19,3,19,469,8,19,1,19,1,19,1,19,3,19,474,8,19,5,19,476,8,19,
		10,19,12,19,479,9,19,1,19,3,19,482,8,19,1,20,1,20,1,21,1,21,1,21,1,22,
		1,22,1,23,1,23,1,23,1,23,1,23,3,23,496,8,23,1,24,1,24,1,25,1,25,1,26,1,
		26,3,26,504,8,26,1,27,1,27,1,28,1,28,1,28,1,28,3,28,512,8,28,3,28,514,
		8,28,1,29,1,29,3,29,518,8,29,1,30,1,30,1,30,1,31,1,31,5,31,525,8,31,10,
		31,12,31,528,9,31,1,31,1,31,4,31,532,8,31,11,31,12,31,533,3,31,536,8,31,
		1,31,1,31,1,31,1,31,1,31,1,31,1,31,3,31,545,8,31,1,32,1,32,1,32,3,32,550,
		8,32,1,33,1,33,1,33,3,33,555,8,33,1,34,1,34,1,34,5,34,560,8,34,10,34,12,
		34,563,9,34,1,34,3,34,566,8,34,1,35,1,35,1,35,5,35,571,8,35,10,35,12,35,
		574,9,35,1,36,1,36,1,36,5,36,579,8,36,10,36,12,36,582,9,36,1,37,1,37,1,
		37,1,37,5,37,588,8,37,10,37,12,37,591,9,37,1,38,1,38,1,38,1,38,5,38,597,
		8,38,10,38,12,38,600,9,38,1,39,1,39,1,39,1,39,3,39,606,8,39,1,40,1,40,
		1,40,1,40,1,40,1,40,1,40,1,40,1,40,3,40,617,8,40,1,41,1,41,1,41,1,41,3,
		41,623,8,41,1,42,1,42,1,42,1,42,1,42,1,42,1,42,1,42,1,42,5,42,634,8,42,
		10,42,12,42,637,9,42,1,42,1,42,1,42,3,42,642,8,42,1,43,1,43,1,43,1,43,
		1,43,1,43,1,43,3,43,651,8,43,1,44,1,44,1,44,1,44,1,44,1,44,1,44,1,44,1,
		44,3,44,662,8,44,1,45,1,45,1,45,1,45,1,45,1,45,1,45,4,45,671,8,45,11,45,
		12,45,672,1,45,1,45,1,45,3,45,678,8,45,1,45,1,45,1,45,3,45,683,8,45,1,
		45,1,45,1,45,3,45,688,8,45,1,46,1,46,1,46,1,46,5,46,694,8,46,10,46,12,
		46,697,9,46,1,46,1,46,1,46,1,47,1,47,1,47,3,47,705,8,47,1,48,1,48,1,48,
		1,48,3,48,711,8,48,3,48,713,8,48,1,49,1,49,1,49,1,49,4,49,719,8,49,11,
		49,12,49,720,1,49,1,49,3,49,725,8,49,1,50,1,50,1,50,1,50,1,50,1,50,3,50,
		733,8,50,1,50,3,50,736,8,50,1,51,1,51,3,51,740,8,51,1,52,1,52,3,52,744,
		8,52,1,52,1,52,1,52,1,53,1,53,3,53,751,8,53,1,53,1,53,1,53,1,54,1,54,1,
		54,5,54,759,8,54,10,54,12,54,762,9,54,1,55,1,55,1,55,5,55,767,8,55,10,
		55,12,55,770,9,55,1,56,1,56,1,56,3,56,775,8,56,1,57,1,57,1,57,1,57,5,57,
		781,8,57,10,57,12,57,784,9,57,1,58,1,58,1,58,1,58,1,58,1,58,1,58,1,58,
		1,58,1,58,1,58,1,58,1,58,3,58,799,8,58,1,59,1,59,1,59,1,60,1,60,1,60,5,
		60,807,8,60,10,60,12,60,810,9,60,1,61,1,61,1,61,5,61,815,8,61,10,61,12,
		61,818,9,61,1,62,1,62,1,62,5,62,823,8,62,10,62,12,62,826,9,62,1,63,1,63,
		1,63,5,63,831,8,63,10,63,12,63,834,9,63,1,64,1,64,1,64,5,64,839,8,64,10,
		64,12,64,842,9,64,1,65,1,65,1,65,5,65,847,8,65,10,65,12,65,850,9,65,1,
		66,1,66,1,66,3,66,855,8,66,1,67,1,67,1,67,3,67,860,8,67,1,68,3,68,863,
		8,68,1,68,1,68,5,68,867,8,68,10,68,12,68,870,9,68,1,69,1,69,1,69,3,69,
		875,8,69,1,69,1,69,1,69,3,69,880,8,69,1,69,1,69,1,69,3,69,885,8,69,1,69,
		1,69,1,69,1,69,4,69,891,8,69,11,69,12,69,892,1,69,1,69,1,69,1,69,3,69,
		899,8,69,1,70,1,70,3,70,903,8,70,1,70,1,70,1,70,1,70,3,70,909,8,70,5,70,
		911,8,70,10,70,12,70,914,9,70,1,70,3,70,917,8,70,3,70,919,8,70,1,71,1,
		71,3,71,923,8,71,1,71,1,71,1,71,1,71,1,71,1,71,1,71,3,71,932,8,71,1,72,
		1,72,1,72,5,72,937,8,72,10,72,12,72,940,9,72,1,72,3,72,943,8,72,1,73,1,
		73,3,73,947,8,73,1,73,1,73,3,73,951,8,73,1,73,3,73,954,8,73,3,73,956,8,
		73,1,74,1,74,3,74,960,8,74,1,75,1,75,3,75,964,8,75,1,75,1,75,1,75,3,75,
		969,8,75,5,75,971,8,75,10,75,12,75,974,9,75,1,75,3,75,977,8,75,1,76,1,
		76,1,76,5,76,982,8,76,10,76,12,76,985,9,76,1,76,3,76,988,8,76,1,77,1,77,
		1,77,1,77,1,77,1,77,3,77,996,8,77,1,77,1,77,1,77,1,77,1,77,1,77,1,77,1,
		77,3,77,1006,8,77,5,77,1008,8,77,10,77,12,77,1011,9,77,1,77,3,77,1014,
		8,77,3,77,1016,8,77,1,77,1,77,3,77,1020,8,77,1,77,1,77,1,77,1,77,3,77,
		1026,8,77,5,77,1028,8,77,10,77,12,77,1031,9,77,1,77,3,77,1034,8,77,3,77,
		1036,8,77,3,77,1038,8,77,1,78,1,78,1,78,1,78,3,78,1044,8,78,1,78,3,78,
		1047,8,78,1,78,1,78,1,78,1,79,1,79,1,79,5,79,1055,8,79,10,79,12,79,1058,
		9,79,1,79,3,79,1061,8,79,1,80,1,80,3,80,1065,8,80,1,80,1,80,1,80,1,80,
		1,80,1,80,1,80,1,80,3,80,1075,8,80,1,81,1,81,3,81,1079,8,81,1,82,3,82,
		1082,8,82,1,82,1,82,1,82,1,82,1,82,3,82,1089,8,82,1,83,1,83,1,83,3,83,
		1094,8,83,1,84,1,84,1,85,1,85,3,85,1100,8,85,1,86,1,86,1,86,3,86,1105,
		8,86,1,86,0,0,87,0,2,4,6,8,10,12,14,16,18,20,22,24,26,28,30,32,34,36,38,
		40,42,44,46,48,50,52,54,56,58,60,62,64,66,68,70,72,74,76,78,80,82,84,86,
		88,90,92,94,96,98,100,102,104,106,108,110,112,114,116,118,120,122,124,
		126,128,130,132,134,136,138,140,142,144,146,148,150,152,154,156,158,160,
		162,164,166,168,170,172,0,6,1,0,83,95,1,0,49,50,1,0,64,65,1,0,66,67,3,
		0,51,51,68,70,81,81,2,0,66,67,71,71,1231,0,179,1,0,0,0,2,185,1,0,0,0,4,
		190,1,0,0,0,6,199,1,0,0,0,8,211,1,0,0,0,10,215,1,0,0,0,12,221,1,0,0,0,
		14,224,1,0,0,0,16,234,1,0,0,0,18,321,1,0,0,0,20,323,1,0,0,0,22,409,1,0,
		0,0,24,411,1,0,0,0,26,415,1,0,0,0,28,417,1,0,0,0,30,438,1,0,0,0,32,440,
		1,0,0,0,34,457,1,0,0,0,36,460,1,0,0,0,38,468,1,0,0,0,40,483,1,0,0,0,42,
		485,1,0,0,0,44,488,1,0,0,0,46,495,1,0,0,0,48,497,1,0,0,0,50,499,1,0,0,
		0,52,501,1,0,0,0,54,505,1,0,0,0,56,507,1,0,0,0,58,517,1,0,0,0,60,519,1,
		0,0,0,62,522,1,0,0,0,64,546,1,0,0,0,66,551,1,0,0,0,68,556,1,0,0,0,70,567,
		1,0,0,0,72,575,1,0,0,0,74,583,1,0,0,0,76,592,1,0,0,0,78,601,1,0,0,0,80,
		616,1,0,0,0,82,618,1,0,0,0,84,624,1,0,0,0,86,643,1,0,0,0,88,652,1,0,0,
		0,90,663,1,0,0,0,92,689,1,0,0,0,94,701,1,0,0,0,96,706,1,0,0,0,98,724,1,
		0,0,0,100,735,1,0,0,0,102,739,1,0,0,0,104,741,1,0,0,0,106,748,1,0,0,0,
		108,755,1,0,0,0,110,763,1,0,0,0,112,774,1,0,0,0,114,776,1,0,0,0,116,798,
		1,0,0,0,118,800,1,0,0,0,120,803,1,0,0,0,122,811,1,0,0,0,124,819,1,0,0,
		0,126,827,1,0,0,0,128,835,1,0,0,0,130,843,1,0,0,0,132,854,1,0,0,0,134,
		856,1,0,0,0,136,862,1,0,0,0,138,898,1,0,0,0,140,902,1,0,0,0,142,931,1,
		0,0,0,144,933,1,0,0,0,146,955,1,0,0,0,148,957,1,0,0,0,150,963,1,0,0,0,
		152,978,1,0,0,0,154,1037,1,0,0,0,156,1039,1,0,0,0,158,1051,1,0,0,0,160,
		1074,1,0,0,0,162,1078,1,0,0,0,164,1081,1,0,0,0,166,1090,1,0,0,0,168,1095,
		1,0,0,0,170,1097,1,0,0,0,172,1104,1,0,0,0,174,180,5,39,0,0,175,180,3,28,
		14,0,176,177,3,80,40,0,177,178,5,39,0,0,178,180,1,0,0,0,179,174,1,0,0,
		0,179,175,1,0,0,0,179,176,1,0,0,0,180,1,1,0,0,0,181,184,5,39,0,0,182,184,
		3,26,13,0,183,181,1,0,0,0,183,182,1,0,0,0,184,187,1,0,0,0,185,183,1,0,
		0,0,185,186,1,0,0,0,186,188,1,0,0,0,187,185,1,0,0,0,188,189,5,0,0,1,189,
		3,1,0,0,0,190,194,3,152,76,0,191,193,5,39,0,0,192,191,1,0,0,0,193,196,
		1,0,0,0,194,192,1,0,0,0,194,195,1,0,0,0,195,197,1,0,0,0,196,194,1,0,0,
		0,197,198,5,0,0,1,198,5,1,0,0,0,199,200,5,81,0,0,200,206,3,72,36,0,201,
		203,5,52,0,0,202,204,3,158,79,0,203,202,1,0,0,0,203,204,1,0,0,0,204,205,
		1,0,0,0,205,207,5,53,0,0,206,201,1,0,0,0,206,207,1,0,0,0,207,208,1,0,0,
		0,208,209,5,39,0,0,209,7,1,0,0,0,210,212,3,6,3,0,211,210,1,0,0,0,212,213,
		1,0,0,0,213,211,1,0,0,0,213,214,1,0,0,0,214,9,1,0,0,0,215,219,3,8,4,0,
		216,220,3,156,78,0,217,220,3,14,7,0,218,220,3,12,6,0,219,216,1,0,0,0,219,
		217,1,0,0,0,219,218,1,0,0,0,220,11,1,0,0,0,221,222,5,37,0,0,222,223,3,
		14,7,0,223,13,1,0,0,0,224,225,5,4,0,0,225,226,5,40,0,0,226,229,3,16,8,
		0,227,228,5,82,0,0,228,230,3,100,50,0,229,227,1,0,0,0,229,230,1,0,0,0,
		230,231,1,0,0,0,231,232,5,55,0,0,232,233,3,98,49,0,233,15,1,0,0,0,234,
		236,5,52,0,0,235,237,3,18,9,0,236,235,1,0,0,0,236,237,1,0,0,0,237,238,
		1,0,0,0,238,239,5,53,0,0,239,17,1,0,0,0,240,243,3,20,10,0,241,242,5,58,
		0,0,242,244,3,100,50,0,243,241,1,0,0,0,243,244,1,0,0,0,244,253,1,0,0,0,
		245,246,5,54,0,0,246,249,3,20,10,0,247,248,5,58,0,0,248,250,3,100,50,0,
		249,247,1,0,0,0,249,250,1,0,0,0,250,252,1,0,0,0,251,245,1,0,0,0,252,255,
		1,0,0,0,253,251,1,0,0,0,253,254,1,0,0,0,254,289,1,0,0,0,255,253,1,0,0,
		0,256,287,5,54,0,0,257,259,5,51,0,0,258,260,3,20,10,0,259,258,1,0,0,0,
		259,260,1,0,0,0,260,269,1,0,0,0,261,262,5,54,0,0,262,265,3,20,10,0,263,
		264,5,58,0,0,264,266,3,100,50,0,265,263,1,0,0,0,265,266,1,0,0,0,266,268,
		1,0,0,0,267,261,1,0,0,0,268,271,1,0,0,0,269,267,1,0,0,0,269,270,1,0,0,
		0,270,280,1,0,0,0,271,269,1,0,0,0,272,278,5,54,0,0,273,274,5,57,0,0,274,
		276,3,20,10,0,275,277,5,54,0,0,276,275,1,0,0,0,276,277,1,0,0,0,277,279,
		1,0,0,0,278,273,1,0,0,0,278,279,1,0,0,0,279,281,1,0,0,0,280,272,1,0,0,
		0,280,281,1,0,0,0,281,288,1,0,0,0,282,283,5,57,0,0,283,285,3,20,10,0,284,
		286,5,54,0,0,285,284,1,0,0,0,285,286,1,0,0,0,286,288,1,0,0,0,287,257,1,
		0,0,0,287,282,1,0,0,0,287,288,1,0,0,0,288,290,1,0,0,0,289,256,1,0,0,0,
		289,290,1,0,0,0,290,322,1,0,0,0,291,293,5,51,0,0,292,294,3,20,10,0,293,
		292,1,0,0,0,293,294,1,0,0,0,294,303,1,0,0,0,295,296,5,54,0,0,296,299,3,
		20,10,0,297,298,5,58,0,0,298,300,3,100,50,0,299,297,1,0,0,0,299,300,1,
		0,0,0,300,302,1,0,0,0,301,295,1,0,0,0,302,305,1,0,0,0,303,301,1,0,0,0,
		303,304,1,0,0,0,304,314,1,0,0,0,305,303,1,0,0,0,306,312,5,54,0,0,307,308,
		5,57,0,0,308,310,3,20,10,0,309,311,5,54,0,0,310,309,1,0,0,0,310,311,1,
		0,0,0,311,313,1,0,0,0,312,307,1,0,0,0,312,313,1,0,0,0,313,315,1,0,0,0,
		314,306,1,0,0,0,314,315,1,0,0,0,315,322,1,0,0,0,316,317,5,57,0,0,317,319,
		3,20,10,0,318,320,5,54,0,0,319,318,1,0,0,0,319,320,1,0,0,0,320,322,1,0,
		0,0,321,240,1,0,0,0,321,291,1,0,0,0,321,316,1,0,0,0,322,19,1,0,0,0,323,
		326,5,40,0,0,324,325,5,55,0,0,325,327,3,100,50,0,326,324,1,0,0,0,326,327,
		1,0,0,0,327,21,1,0,0,0,328,331,3,24,12,0,329,330,5,58,0,0,330,332,3,100,
		50,0,331,329,1,0,0,0,331,332,1,0,0,0,332,341,1,0,0,0,333,334,5,54,0,0,
		334,337,3,24,12,0,335,336,5,58,0,0,336,338,3,100,50,0,337,335,1,0,0,0,
		337,338,1,0,0,0,338,340,1,0,0,0,339,333,1,0,0,0,340,343,1,0,0,0,341,339,
		1,0,0,0,341,342,1,0,0,0,342,377,1,0,0,0,343,341,1,0,0,0,344,375,5,54,0,
		0,345,347,5,51,0,0,346,348,3,24,12,0,347,346,1,0,0,0,347,348,1,0,0,0,348,
		357,1,0,0,0,349,350,5,54,0,0,350,353,3,24,12,0,351,352,5,58,0,0,352,354,
		3,100,50,0,353,351,1,0,0,0,353,354,1,0,0,0,354,356,1,0,0,0,355,349,1,0,
		0,0,356,359,1,0,0,0,357,355,1,0,0,0,357,358,1,0,0,0,358,368,1,0,0,0,359,
		357,1,0,0,0,360,366,5,54,0,0,361,362,5,57,0,0,362,364,3,24,12,0,363,365,
		5,54,0,0,364,363,1,0,0,0,364,365,1,0,0,0,365,367,1,0,0,0,366,361,1,0,0,
		0,366,367,1,0,0,0,367,369,1,0,0,0,368,360,1,0,0,0,368,369,1,0,0,0,369,
		376,1,0,0,0,370,371,5,57,0,0,371,373,3,24,12,0,372,374,5,54,0,0,373,372,
		1,0,0,0,373,374,1,0,0,0,374,376,1,0,0,0,375,345,1,0,0,0,375,370,1,0,0,
		0,375,376,1,0,0,0,376,378,1,0,0,0,377,344,1,0,0,0,377,378,1,0,0,0,378,
		410,1,0,0,0,379,381,5,51,0,0,380,382,3,24,12,0,381,380,1,0,0,0,381,382,
		1,0,0,0,382,391,1,0,0,0,383,384,5,54,0,0,384,387,3,24,12,0,385,386,5,58,
		0,0,386,388,3,100,50,0,387,385,1,0,0,0,387,388,1,0,0,0,388,390,1,0,0,0,
		389,383,1,0,0,0,390,393,1,0,0,0,391,389,1,0,0,0,391,392,1,0,0,0,392,402,
		1,0,0,0,393,391,1,0,0,0,394,400,5,54,0,0,395,396,5,57,0,0,396,398,3,24,
		12,0,397,399,5,54,0,0,398,397,1,0,0,0,398,399,1,0,0,0,399,401,1,0,0,0,
		400,395,1,0,0,0,400,401,1,0,0,0,401,403,1,0,0,0,402,394,1,0,0,0,402,403,
		1,0,0,0,403,410,1,0,0,0,404,405,5,57,0,0,405,407,3,24,12,0,406,408,5,54,
		0,0,407,406,1,0,0,0,407,408,1,0,0,0,408,410,1,0,0,0,409,328,1,0,0,0,409,
		379,1,0,0,0,409,404,1,0,0,0,410,23,1,0,0,0,411,412,5,40,0,0,412,25,1,0,
		0,0,413,416,3,28,14,0,414,416,3,80,40,0,415,413,1,0,0,0,415,414,1,0,0,
		0,416,27,1,0,0,0,417,422,3,30,15,0,418,419,5,56,0,0,419,421,3,30,15,0,
		420,418,1,0,0,0,421,424,1,0,0,0,422,420,1,0,0,0,422,423,1,0,0,0,423,426,
		1,0,0,0,424,422,1,0,0,0,425,427,5,56,0,0,426,425,1,0,0,0,426,427,1,0,0,
		0,427,428,1,0,0,0,428,429,5,39,0,0,429,29,1,0,0,0,430,439,3,32,16,0,431,
		439,3,42,21,0,432,439,3,44,22,0,433,439,3,46,23,0,434,439,3,58,29,0,435,
		439,3,74,37,0,436,439,3,76,38,0,437,439,3,78,39,0,438,430,1,0,0,0,438,
		431,1,0,0,0,438,432,1,0,0,0,438,433,1,0,0,0,438,434,1,0,0,0,438,435,1,
		0,0,0,438,436,1,0,0,0,438,437,1,0,0,0,439,31,1,0,0,0,440,448,3,38,19,0,
		441,449,3,36,18,0,442,445,3,40,20,0,443,446,3,170,85,0,444,446,3,152,76,
		0,445,443,1,0,0,0,445,444,1,0,0,0,446,449,1,0,0,0,447,449,3,34,17,0,448,
		441,1,0,0,0,448,442,1,0,0,0,448,447,1,0,0,0,449,33,1,0,0,0,450,453,5,58,
		0,0,451,454,3,170,85,0,452,454,3,38,19,0,453,451,1,0,0,0,453,452,1,0,0,
		0,454,456,1,0,0,0,455,450,1,0,0,0,456,459,1,0,0,0,457,455,1,0,0,0,457,
		458,1,0,0,0,458,35,1,0,0,0,459,457,1,0,0,0,460,461,5,55,0,0,461,464,3,
		100,50,0,462,463,5,58,0,0,463,465,3,100,50,0,464,462,1,0,0,0,464,465,1,
		0,0,0,465,37,1,0,0,0,466,469,3,100,50,0,467,469,3,118,59,0,468,466,1,0,
		0,0,468,467,1,0,0,0,469,477,1,0,0,0,470,473,5,54,0,0,471,474,3,100,50,
		0,472,474,3,118,59,0,473,471,1,0,0,0,473,472,1,0,0,0,474,476,1,0,0,0,475,
		470,1,0,0,0,476,479,1,0,0,0,477,475,1,0,0,0,477,478,1,0,0,0,478,481,1,
		0,0,0,479,477,1,0,0,0,480,482,5,54,0,0,481,480,1,0,0,0,481,482,1,0,0,0,
		482,39,1,0,0,0,483,484,7,0,0,0,484,41,1,0,0,0,485,486,5,33,0,0,486,487,
		3,150,75,0,487,43,1,0,0,0,488,489,5,34,0,0,489,45,1,0,0,0,490,496,3,48,
		24,0,491,496,3,50,25,0,492,496,3,52,26,0,493,496,3,56,28,0,494,496,3,54,
		27,0,495,490,1,0,0,0,495,491,1,0,0,0,495,492,1,0,0,0,495,493,1,0,0,0,495,
		494,1,0,0,0,496,47,1,0,0,0,497,498,5,36,0,0,498,49,1,0,0,0,499,500,5,35,
		0,0,500,51,1,0,0,0,501,503,5,5,0,0,502,504,3,152,76,0,503,502,1,0,0,0,
		503,504,1,0,0,0,504,53,1,0,0,0,505,506,3,170,85,0,506,55,1,0,0,0,507,513,
		5,6,0,0,508,511,3,100,50,0,509,510,5,7,0,0,510,512,3,100,50,0,511,509,
		1,0,0,0,511,512,1,0,0,0,512,514,1,0,0,0,513,508,1,0,0,0,513,514,1,0,0,
		0,514,57,1,0,0,0,515,518,3,60,30,0,516,518,3,62,31,0,517,515,1,0,0,0,517,
		516,1,0,0,0,518,59,1,0,0,0,519,520,5,8,0,0,520,521,3,70,35,0,521,61,1,
		0,0,0,522,535,5,7,0,0,523,525,7,1,0,0,524,523,1,0,0,0,525,528,1,0,0,0,
		526,524,1,0,0,0,526,527,1,0,0,0,527,529,1,0,0,0,528,526,1,0,0,0,529,536,
		3,72,36,0,530,532,7,1,0,0,531,530,1,0,0,0,532,533,1,0,0,0,533,531,1,0,
		0,0,533,534,1,0,0,0,534,536,1,0,0,0,535,526,1,0,0,0,535,531,1,0,0,0,536,
		537,1,0,0,0,537,544,5,8,0,0,538,545,5,51,0,0,539,540,5,52,0,0,540,541,
		3,68,34,0,541,542,5,53,0,0,542,545,1,0,0,0,543,545,3,68,34,0,544,538,1,
		0,0,0,544,539,1,0,0,0,544,543,1,0,0,0,545,63,1,0,0,0,546,549,5,40,0,0,
		547,548,5,9,0,0,548,550,5,40,0,0,549,547,1,0,0,0,549,550,1,0,0,0,550,65,
		1,0,0,0,551,554,3,72,36,0,552,553,5,9,0,0,553,555,5,40,0,0,554,552,1,0,
		0,0,554,555,1,0,0,0,555,67,1,0,0,0,556,561,3,64,32,0,557,558,5,54,0,0,
		558,560,3,64,32,0,559,557,1,0,0,0,560,563,1,0,0,0,561,559,1,0,0,0,561,
		562,1,0,0,0,562,565,1,0,0,0,563,561,1,0,0,0,564,566,5,54,0,0,565,564,1,
		0,0,0,565,566,1,0,0,0,566,69,1,0,0,0,567,572,3,66,33,0,568,569,5,54,0,
		0,569,571,3,66,33,0,570,568,1,0,0,0,571,574,1,0,0,0,572,570,1,0,0,0,572,
		573,1,0,0,0,573,71,1,0,0,0,574,572,1,0,0,0,575,580,5,40,0,0,576,577,5,
		49,0,0,577,579,5,40,0,0,578,576,1,0,0,0,579,582,1,0,0,0,580,578,1,0,0,
		0,580,581,1,0,0,0,581,73,1,0,0,0,582,580,1,0,0,0,583,584,5,10,0,0,584,
		589,5,40,0,0,585,586,5,54,0,0,586,588,5,40,0,0,587,585,1,0,0,0,588,591,
		1,0,0,0,589,587,1,0,0,0,589,590,1,0,0,0,590,75,1,0,0,0,591,589,1,0,0,0,
		592,593,5,11,0,0,593,598,5,40,0,0,594,595,5,54,0,0,595,597,5,40,0,0,596,
		594,1,0,0,0,597,600,1,0,0,0,598,596,1,0,0,0,598,599,1,0,0,0,599,77,1,0,
		0,0,600,598,1,0,0,0,601,602,5,12,0,0,602,605,3,100,50,0,603,604,5,54,0,
		0,604,606,3,100,50,0,605,603,1,0,0,0,605,606,1,0,0,0,606,79,1,0,0,0,607,
		617,3,84,42,0,608,617,3,86,43,0,609,617,3,88,44,0,610,617,3,90,45,0,611,
		617,3,92,46,0,612,617,3,14,7,0,613,617,3,156,78,0,614,617,3,10,5,0,615,
		617,3,82,41,0,616,607,1,0,0,0,616,608,1,0,0,0,616,609,1,0,0,0,616,610,
		1,0,0,0,616,611,1,0,0,0,616,612,1,0,0,0,616,613,1,0,0,0,616,614,1,0,0,
		0,616,615,1,0,0,0,617,81,1,0,0,0,618,622,5,37,0,0,619,623,3,14,7,0,620,
		623,3,92,46,0,621,623,3,88,44,0,622,619,1,0,0,0,622,620,1,0,0,0,622,621,
		1,0,0,0,623,83,1,0,0,0,624,625,5,13,0,0,625,626,3,100,50,0,626,627,5,55,
		0,0,627,635,3,98,49,0,628,629,5,14,0,0,629,630,3,100,50,0,630,631,5,55,
		0,0,631,632,3,98,49,0,632,634,1,0,0,0,633,628,1,0,0,0,634,637,1,0,0,0,
		635,633,1,0,0,0,635,636,1,0,0,0,636,641,1,0,0,0,637,635,1,0,0,0,638,639,
		5,15,0,0,639,640,5,55,0,0,640,642,3,98,49,0,641,638,1,0,0,0,641,642,1,
		0,0,0,642,85,1,0,0,0,643,644,5,16,0,0,644,645,3,100,50,0,645,646,5,55,
		0,0,646,650,3,98,49,0,647,648,5,15,0,0,648,649,5,55,0,0,649,651,3,98,49,
		0,650,647,1,0,0,0,650,651,1,0,0,0,651,87,1,0,0,0,652,653,5,17,0,0,653,
		654,3,150,75,0,654,655,5,18,0,0,655,656,3,152,76,0,656,657,5,55,0,0,657,
		661,3,98,49,0,658,659,5,15,0,0,659,660,5,55,0,0,660,662,3,98,49,0,661,
		658,1,0,0,0,661,662,1,0,0,0,662,89,1,0,0,0,663,664,5,19,0,0,664,665,5,
		55,0,0,665,687,3,98,49,0,666,667,3,96,48,0,667,668,5,55,0,0,668,669,3,
		98,49,0,669,671,1,0,0,0,670,666,1,0,0,0,671,672,1,0,0,0,672,670,1,0,0,
		0,672,673,1,0,0,0,673,677,1,0,0,0,674,675,5,15,0,0,675,676,5,55,0,0,676,
		678,3,98,49,0,677,674,1,0,0,0,677,678,1,0,0,0,678,682,1,0,0,0,679,680,
		5,20,0,0,680,681,5,55,0,0,681,683,3,98,49,0,682,679,1,0,0,0,682,683,1,
		0,0,0,683,688,1,0,0,0,684,685,5,20,0,0,685,686,5,55,0,0,686,688,3,98,49,
		0,687,670,1,0,0,0,687,684,1,0,0,0,688,91,1,0,0,0,689,690,5,21,0,0,690,
		695,3,94,47,0,691,692,5,54,0,0,692,694,3,94,47,0,693,691,1,0,0,0,694,697,
		1,0,0,0,695,693,1,0,0,0,695,696,1,0,0,0,696,698,1,0,0,0,697,695,1,0,0,
		0,698,699,5,55,0,0,699,700,3,98,49,0,700,93,1,0,0,0,701,704,3,100,50,0,
		702,703,5,9,0,0,703,705,3,120,60,0,704,702,1,0,0,0,704,705,1,0,0,0,705,
		95,1,0,0,0,706,712,5,22,0,0,707,710,3,100,50,0,708,709,5,9,0,0,709,711,
		5,40,0,0,710,708,1,0,0,0,710,711,1,0,0,0,711,713,1,0,0,0,712,707,1,0,0,
		0,712,713,1,0,0,0,713,97,1,0,0,0,714,725,3,28,14,0,715,716,5,39,0,0,716,
		718,5,98,0,0,717,719,3,26,13,0,718,717,1,0,0,0,719,720,1,0,0,0,720,718,
		1,0,0,0,720,721,1,0,0,0,721,722,1,0,0,0,722,723,5,99,0,0,723,725,1,0,0,
		0,724,714,1,0,0,0,724,715,1,0,0,0,725,99,1,0,0,0,726,732,3,108,54,0,727,
		728,5,13,0,0,728,729,3,108,54,0,729,730,5,15,0,0,730,731,3,100,50,0,731,
		733,1,0,0,0,732,727,1,0,0,0,732,733,1,0,0,0,733,736,1,0,0,0,734,736,3,
		104,52,0,735,726,1,0,0,0,735,734,1,0,0,0,736,101,1,0,0,0,737,740,3,108,
		54,0,738,740,3,106,53,0,739,737,1,0,0,0,739,738,1,0,0,0,740,103,1,0,0,
		0,741,743,5,23,0,0,742,744,3,22,11,0,743,742,1,0,0,0,743,744,1,0,0,0,744,
		745,1,0,0,0,745,746,5,55,0,0,746,747,3,100,50,0,747,105,1,0,0,0,748,750,
		5,23,0,0,749,751,3,22,11,0,750,749,1,0,0,0,750,751,1,0,0,0,751,752,1,0,
		0,0,752,753,5,55,0,0,753,754,3,102,51,0,754,107,1,0,0,0,755,760,3,110,
		55,0,756,757,5,24,0,0,757,759,3,110,55,0,758,756,1,0,0,0,759,762,1,0,0,
		0,760,758,1,0,0,0,760,761,1,0,0,0,761,109,1,0,0,0,762,760,1,0,0,0,763,
		768,3,112,56,0,764,765,5,25,0,0,765,767,3,112,56,0,766,764,1,0,0,0,767,
		770,1,0,0,0,768,766,1,0,0,0,768,769,1,0,0,0,769,111,1,0,0,0,770,768,1,
		0,0,0,771,772,5,26,0,0,772,775,3,112,56,0,773,775,3,114,57,0,774,771,1,
		0,0,0,774,773,1,0,0,0,775,113,1,0,0,0,776,782,3,120,60,0,777,778,3,116,
		58,0,778,779,3,120,60,0,779,781,1,0,0,0,780,777,1,0,0,0,781,784,1,0,0,
		0,782,780,1,0,0,0,782,783,1,0,0,0,783,115,1,0,0,0,784,782,1,0,0,0,785,
		799,5,74,0,0,786,799,5,75,0,0,787,799,5,76,0,0,788,799,5,77,0,0,789,799,
		5,78,0,0,790,799,5,79,0,0,791,799,5,80,0,0,792,799,5,18,0,0,793,794,5,
		26,0,0,794,799,5,18,0,0,795,799,5,27,0,0,796,797,5,27,0,0,797,799,5,26,
		0,0,798,785,1,0,0,0,798,786,1,0,0,0,798,787,1,0,0,0,798,788,1,0,0,0,798,
		789,1,0,0,0,798,790,1,0,0,0,798,791,1,0,0,0,798,792,1,0,0,0,798,793,1,
		0,0,0,798,795,1,0,0,0,798,796,1,0,0,0,799,117,1,0,0,0,800,801,5,51,0,0,
		801,802,3,120,60,0,802,119,1,0,0,0,803,808,3,122,61,0,804,805,5,61,0,0,
		805,807,3,122,61,0,806,804,1,0,0,0,807,810,1,0,0,0,808,806,1,0,0,0,808,
		809,1,0,0,0,809,121,1,0,0,0,810,808,1,0,0,0,811,816,3,124,62,0,812,813,
		5,62,0,0,813,815,3,124,62,0,814,812,1,0,0,0,815,818,1,0,0,0,816,814,1,
		0,0,0,816,817,1,0,0,0,817,123,1,0,0,0,818,816,1,0,0,0,819,824,3,126,63,
		0,820,821,5,63,0,0,821,823,3,126,63,0,822,820,1,0,0,0,823,826,1,0,0,0,
		824,822,1,0,0,0,824,825,1,0,0,0,825,125,1,0,0,0,826,824,1,0,0,0,827,832,
		3,128,64,0,828,829,7,2,0,0,829,831,3,128,64,0,830,828,1,0,0,0,831,834,
		1,0,0,0,832,830,1,0,0,0,832,833,1,0,0,0,833,127,1,0,0,0,834,832,1,0,0,
		0,835,840,3,130,65,0,836,837,7,3,0,0,837,839,3,130,65,0,838,836,1,0,0,
		0,839,842,1,0,0,0,840,838,1,0,0,0,840,841,1,0,0,0,841,129,1,0,0,0,842,
		840,1,0,0,0,843,848,3,132,66,0,844,845,7,4,0,0,845,847,3,132,66,0,846,
		844,1,0,0,0,847,850,1,0,0,0,848,846,1,0,0,0,848,849,1,0,0,0,849,131,1,
		0,0,0,850,848,1,0,0,0,851,852,7,5,0,0,852,855,3,132,66,0,853,855,3,134,
		67,0,854,851,1,0,0,0,854,853,1,0,0,0,855,133,1,0,0,0,856,859,3,136,68,
		0,857,858,5,57,0,0,858,860,3,132,66,0,859,857,1,0,0,0,859,860,1,0,0,0,
		860,135,1,0,0,0,861,863,5,38,0,0,862,861,1,0,0,0,862,863,1,0,0,0,863,864,
		1,0,0,0,864,868,3,138,69,0,865,867,3,142,71,0,866,865,1,0,0,0,867,870,
		1,0,0,0,868,866,1,0,0,0,868,869,1,0,0,0,869,137,1,0,0,0,870,868,1,0,0,
		0,871,874,5,52,0,0,872,875,3,170,85,0,873,875,3,140,70,0,874,872,1,0,0,
		0,874,873,1,0,0,0,874,875,1,0,0,0,875,876,1,0,0,0,876,899,5,53,0,0,877,
		879,5,59,0,0,878,880,3,140,70,0,879,878,1,0,0,0,879,880,1,0,0,0,880,881,
		1,0,0,0,881,899,5,60,0,0,882,884,5,72,0,0,883,885,3,154,77,0,884,883,1,
		0,0,0,884,885,1,0,0,0,885,886,1,0,0,0,886,899,5,73,0,0,887,899,5,40,0,
		0,888,899,5,2,0,0,889,891,5,1,0,0,890,889,1,0,0,0,891,892,1,0,0,0,892,
		890,1,0,0,0,892,893,1,0,0,0,893,899,1,0,0,0,894,899,5,50,0,0,895,899,5,
		28,0,0,896,899,5,29,0,0,897,899,5,30,0,0,898,871,1,0,0,0,898,877,1,0,0,
		0,898,882,1,0,0,0,898,887,1,0,0,0,898,888,1,0,0,0,898,890,1,0,0,0,898,
		894,1,0,0,0,898,895,1,0,0,0,898,896,1,0,0,0,898,897,1,0,0,0,899,139,1,
		0,0,0,900,903,3,100,50,0,901,903,3,118,59,0,902,900,1,0,0,0,902,901,1,
		0,0,0,903,918,1,0,0,0,904,919,3,164,82,0,905,908,5,54,0,0,906,909,3,100,
		50,0,907,909,3,118,59,0,908,906,1,0,0,0,908,907,1,0,0,0,909,911,1,0,0,
		0,910,905,1,0,0,0,911,914,1,0,0,0,912,910,1,0,0,0,912,913,1,0,0,0,913,
		916,1,0,0,0,914,912,1,0,0,0,915,917,5,54,0,0,916,915,1,0,0,0,916,917,1,
		0,0,0,917,919,1,0,0,0,918,904,1,0,0,0,918,912,1,0,0,0,919,141,1,0,0,0,
		920,922,5,52,0,0,921,923,3,158,79,0,922,921,1,0,0,0,922,923,1,0,0,0,923,
		924,1,0,0,0,924,932,5,53,0,0,925,926,5,59,0,0,926,927,3,144,72,0,927,928,
		5,60,0,0,928,932,1,0,0,0,929,930,5,49,0,0,930,932,5,40,0,0,931,920,1,0,
		0,0,931,925,1,0,0,0,931,929,1,0,0,0,932,143,1,0,0,0,933,938,3,146,73,0,
		934,935,5,54,0,0,935,937,3,146,73,0,936,934,1,0,0,0,937,940,1,0,0,0,938,
		936,1,0,0,0,938,939,1,0,0,0,939,942,1,0,0,0,940,938,1,0,0,0,941,943,5,
		54,0,0,942,941,1,0,0,0,942,943,1,0,0,0,943,145,1,0,0,0,944,956,3,100,50,
		0,945,947,3,100,50,0,946,945,1,0,0,0,946,947,1,0,0,0,947,948,1,0,0,0,948,
		950,5,55,0,0,949,951,3,100,50,0,950,949,1,0,0,0,950,951,1,0,0,0,951,953,
		1,0,0,0,952,954,3,148,74,0,953,952,1,0,0,0,953,954,1,0,0,0,954,956,1,0,
		0,0,955,944,1,0,0,0,955,946,1,0,0,0,956,147,1,0,0,0,957,959,5,55,0,0,958,
		960,3,100,50,0,959,958,1,0,0,0,959,960,1,0,0,0,960,149,1,0,0,0,961,964,
		3,120,60,0,962,964,3,118,59,0,963,961,1,0,0,0,963,962,1,0,0,0,964,972,
		1,0,0,0,965,968,5,54,0,0,966,969,3,120,60,0,967,969,3,118,59,0,968,966,
		1,0,0,0,968,967,1,0,0,0,969,971,1,0,0,0,970,965,1,0,0,0,971,974,1,0,0,
		0,972,970,1,0,0,0,972,973,1,0,0,0,973,976,1,0,0,0,974,972,1,0,0,0,975,
		977,5,54,0,0,976,975,1,0,0,0,976,977,1,0,0,0,977,151,1,0,0,0,978,983,3,
		100,50,0,979,980,5,54,0,0,980,982,3,100,50,0,981,979,1,0,0,0,982,985,1,
		0,0,0,983,981,1,0,0,0,983,984,1,0,0,0,984,987,1,0,0,0,985,983,1,0,0,0,
		986,988,5,54,0,0,987,986,1,0,0,0,987,988,1,0,0,0,988,153,1,0,0,0,989,990,
		3,100,50,0,990,991,5,55,0,0,991,992,3,100,50,0,992,996,1,0,0,0,993,994,
		5,57,0,0,994,996,3,120,60,0,995,989,1,0,0,0,995,993,1,0,0,0,996,1015,1,
		0,0,0,997,1016,3,164,82,0,998,1005,5,54,0,0,999,1000,3,100,50,0,1000,1001,
		5,55,0,0,1001,1002,3,100,50,0,1002,1006,1,0,0,0,1003,1004,5,57,0,0,1004,
		1006,3,120,60,0,1005,999,1,0,0,0,1005,1003,1,0,0,0,1006,1008,1,0,0,0,1007,
		998,1,0,0,0,1008,1011,1,0,0,0,1009,1007,1,0,0,0,1009,1010,1,0,0,0,1010,
		1013,1,0,0,0,1011,1009,1,0,0,0,1012,1014,5,54,0,0,1013,1012,1,0,0,0,1013,
		1014,1,0,0,0,1014,1016,1,0,0,0,1015,997,1,0,0,0,1015,1009,1,0,0,0,1016,
		1038,1,0,0,0,1017,1020,3,100,50,0,1018,1020,3,118,59,0,1019,1017,1,0,0,
		0,1019,1018,1,0,0,0,1020,1035,1,0,0,0,1021,1036,3,164,82,0,1022,1025,5,
		54,0,0,1023,1026,3,100,50,0,1024,1026,3,118,59,0,1025,1023,1,0,0,0,1025,
		1024,1,0,0,0,1026,1028,1,0,0,0,1027,1022,1,0,0,0,1028,1031,1,0,0,0,1029,
		1027,1,0,0,0,1029,1030,1,0,0,0,1030,1033,1,0,0,0,1031,1029,1,0,0,0,1032,
		1034,5,54,0,0,1033,1032,1,0,0,0,1033,1034,1,0,0,0,1034,1036,1,0,0,0,1035,
		1021,1,0,0,0,1035,1029,1,0,0,0,1036,1038,1,0,0,0,1037,995,1,0,0,0,1037,
		1019,1,0,0,0,1038,155,1,0,0,0,1039,1040,5,31,0,0,1040,1046,5,40,0,0,1041,
		1043,5,52,0,0,1042,1044,3,158,79,0,1043,1042,1,0,0,0,1043,1044,1,0,0,0,
		1044,1045,1,0,0,0,1045,1047,5,53,0,0,1046,1041,1,0,0,0,1046,1047,1,0,0,
		0,1047,1048,1,0,0,0,1048,1049,5,55,0,0,1049,1050,3,98,49,0,1050,157,1,
		0,0,0,1051,1056,3,160,80,0,1052,1053,5,54,0,0,1053,1055,3,160,80,0,1054,
		1052,1,0,0,0,1055,1058,1,0,0,0,1056,1054,1,0,0,0,1056,1057,1,0,0,0,1057,
		1060,1,0,0,0,1058,1056,1,0,0,0,1059,1061,5,54,0,0,1060,1059,1,0,0,0,1060,
		1061,1,0,0,0,1061,159,1,0,0,0,1062,1064,3,100,50,0,1063,1065,3,164,82,
		0,1064,1063,1,0,0,0,1064,1065,1,0,0,0,1065,1075,1,0,0,0,1066,1067,3,100,
		50,0,1067,1068,5,58,0,0,1068,1069,3,100,50,0,1069,1075,1,0,0,0,1070,1071,
		5,57,0,0,1071,1075,3,100,50,0,1072,1073,5,51,0,0,1073,1075,3,100,50,0,
		1074,1062,1,0,0,0,1074,1066,1,0,0,0,1074,1070,1,0,0,0,1074,1072,1,0,0,
		0,1075,161,1,0,0,0,1076,1079,3,164,82,0,1077,1079,3,166,83,0,1078,1076,
		1,0,0,0,1078,1077,1,0,0,0,1079,163,1,0,0,0,1080,1082,5,37,0,0,1081,1080,
		1,0,0,0,1081,1082,1,0,0,0,1082,1083,1,0,0,0,1083,1084,5,17,0,0,1084,1085,
		3,150,75,0,1085,1086,5,18,0,0,1086,1088,3,108,54,0,1087,1089,3,162,81,
		0,1088,1087,1,0,0,0,1088,1089,1,0,0,0,1089,165,1,0,0,0,1090,1091,5,13,
		0,0,1091,1093,3,102,51,0,1092,1094,3,162,81,0,1093,1092,1,0,0,0,1093,1094,
		1,0,0,0,1094,167,1,0,0,0,1095,1096,5,40,0,0,1096,169,1,0,0,0,1097,1099,
		5,32,0,0,1098,1100,3,172,86,0,1099,1098,1,0,0,0,1099,1100,1,0,0,0,1100,
		171,1,0,0,0,1101,1102,5,7,0,0,1102,1105,3,100,50,0,1103,1105,3,152,76,
		0,1104,1101,1,0,0,0,1104,1103,1,0,0,0,1105,173,1,0,0,0,166,179,183,185,
		194,203,206,213,219,229,236,243,249,253,259,265,269,276,278,280,285,287,
		289,293,299,303,310,312,314,319,321,326,331,337,341,347,353,357,364,366,
		368,373,375,377,381,387,391,398,400,402,407,409,415,422,426,438,445,448,
		453,457,464,468,473,477,481,495,503,511,513,517,526,533,535,544,549,554,
		561,565,572,580,589,598,605,616,622,635,641,650,661,672,677,682,687,695,
		704,710,712,720,724,732,735,739,743,750,760,768,774,782,798,808,816,824,
		832,840,848,854,859,862,868,874,879,884,892,898,902,908,912,916,918,922,
		931,938,942,946,950,953,955,959,963,968,972,976,983,987,995,1005,1009,
		1013,1015,1019,1025,1029,1033,1035,1037,1043,1046,1056,1060,1064,1074,
		1078,1081,1088,1093,1099,1104
	];
	public static __ATN: ATN;
	public static get _ATN(): ATN {
		if (!Python3Parser.__ATN) {
			Python3Parser.__ATN = new ATNDeserializer().deserialize(Python3Parser._serializedATN);
		}

		return Python3Parser.__ATN;
	}

}

// tslint:disable-next-line: class-name
export class Single_inputContext extends ParserRuleContext {
	public NEWLINE(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.NEWLINE, 0); }
	public simple_stmt(): Simple_stmtContext | undefined {
		return this.tryGetRuleContext(0, Simple_stmtContext);
	}
	public compound_stmt(): Compound_stmtContext | undefined {
		return this.tryGetRuleContext(0, Compound_stmtContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_single_input; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterSingle_input) {
			listener.enterSingle_input(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitSingle_input) {
			listener.exitSingle_input(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitSingle_input) {
			return visitor.visitSingle_input(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class File_inputContext extends ParserRuleContext {
	public EOF(): TerminalNode { return this.getToken(Python3Parser.EOF, 0); }
	public NEWLINE(): TerminalNode[];
	public NEWLINE(i: number): TerminalNode;
	public NEWLINE(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.NEWLINE);
		} else {
			return this.getToken(Python3Parser.NEWLINE, i);
		}
	}
	public stmt(): StmtContext[];
	public stmt(i: number): StmtContext;
	public stmt(i?: number): StmtContext | StmtContext[] {
		if (i === undefined) {
			return this.getRuleContexts(StmtContext);
		} else {
			return this.getRuleContext(i, StmtContext);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_file_input; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterFile_input) {
			listener.enterFile_input(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitFile_input) {
			listener.exitFile_input(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitFile_input) {
			return visitor.visitFile_input(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Eval_inputContext extends ParserRuleContext {
	public testlist(): TestlistContext {
		return this.getRuleContext(0, TestlistContext);
	}
	public EOF(): TerminalNode { return this.getToken(Python3Parser.EOF, 0); }
	public NEWLINE(): TerminalNode[];
	public NEWLINE(i: number): TerminalNode;
	public NEWLINE(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.NEWLINE);
		} else {
			return this.getToken(Python3Parser.NEWLINE, i);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_eval_input; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterEval_input) {
			listener.enterEval_input(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitEval_input) {
			listener.exitEval_input(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitEval_input) {
			return visitor.visitEval_input(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class DecoratorContext extends ParserRuleContext {
	public AT(): TerminalNode { return this.getToken(Python3Parser.AT, 0); }
	public dotted_name(): Dotted_nameContext {
		return this.getRuleContext(0, Dotted_nameContext);
	}
	public NEWLINE(): TerminalNode { return this.getToken(Python3Parser.NEWLINE, 0); }
	public OPEN_PAREN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.OPEN_PAREN, 0); }
	public CLOSE_PAREN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.CLOSE_PAREN, 0); }
	public arglist(): ArglistContext | undefined {
		return this.tryGetRuleContext(0, ArglistContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_decorator; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterDecorator) {
			listener.enterDecorator(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitDecorator) {
			listener.exitDecorator(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitDecorator) {
			return visitor.visitDecorator(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class DecoratorsContext extends ParserRuleContext {
	public decorator(): DecoratorContext[];
	public decorator(i: number): DecoratorContext;
	public decorator(i?: number): DecoratorContext | DecoratorContext[] {
		if (i === undefined) {
			return this.getRuleContexts(DecoratorContext);
		} else {
			return this.getRuleContext(i, DecoratorContext);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_decorators; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterDecorators) {
			listener.enterDecorators(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitDecorators) {
			listener.exitDecorators(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitDecorators) {
			return visitor.visitDecorators(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class DecoratedContext extends ParserRuleContext {
	public decorators(): DecoratorsContext {
		return this.getRuleContext(0, DecoratorsContext);
	}
	public classdef(): ClassdefContext | undefined {
		return this.tryGetRuleContext(0, ClassdefContext);
	}
	public funcdef(): FuncdefContext | undefined {
		return this.tryGetRuleContext(0, FuncdefContext);
	}
	public async_funcdef(): Async_funcdefContext | undefined {
		return this.tryGetRuleContext(0, Async_funcdefContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_decorated; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterDecorated) {
			listener.enterDecorated(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitDecorated) {
			listener.exitDecorated(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitDecorated) {
			return visitor.visitDecorated(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Async_funcdefContext extends ParserRuleContext {
	public ASYNC(): TerminalNode { return this.getToken(Python3Parser.ASYNC, 0); }
	public funcdef(): FuncdefContext {
		return this.getRuleContext(0, FuncdefContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_async_funcdef; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterAsync_funcdef) {
			listener.enterAsync_funcdef(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitAsync_funcdef) {
			listener.exitAsync_funcdef(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitAsync_funcdef) {
			return visitor.visitAsync_funcdef(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class FuncdefContext extends ParserRuleContext {
	public DEF(): TerminalNode { return this.getToken(Python3Parser.DEF, 0); }
	public NAME(): TerminalNode { return this.getToken(Python3Parser.NAME, 0); }
	public parameters(): ParametersContext {
		return this.getRuleContext(0, ParametersContext);
	}
	public COLON(): TerminalNode { return this.getToken(Python3Parser.COLON, 0); }
	public suite(): SuiteContext {
		return this.getRuleContext(0, SuiteContext);
	}
	public ARROW(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.ARROW, 0); }
	public test(): TestContext | undefined {
		return this.tryGetRuleContext(0, TestContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_funcdef; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterFuncdef) {
			listener.enterFuncdef(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitFuncdef) {
			listener.exitFuncdef(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitFuncdef) {
			return visitor.visitFuncdef(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class ParametersContext extends ParserRuleContext {
	public OPEN_PAREN(): TerminalNode { return this.getToken(Python3Parser.OPEN_PAREN, 0); }
	public CLOSE_PAREN(): TerminalNode { return this.getToken(Python3Parser.CLOSE_PAREN, 0); }
	public typedargslist(): TypedargslistContext | undefined {
		return this.tryGetRuleContext(0, TypedargslistContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_parameters; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterParameters) {
			listener.enterParameters(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitParameters) {
			listener.exitParameters(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitParameters) {
			return visitor.visitParameters(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class TypedargslistContext extends ParserRuleContext {
	public tfpdef(): TfpdefContext[];
	public tfpdef(i: number): TfpdefContext;
	public tfpdef(i?: number): TfpdefContext | TfpdefContext[] {
		if (i === undefined) {
			return this.getRuleContexts(TfpdefContext);
		} else {
			return this.getRuleContext(i, TfpdefContext);
		}
	}
	public STAR(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.STAR, 0); }
	public POWER(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.POWER, 0); }
	public ASSIGN(): TerminalNode[];
	public ASSIGN(i: number): TerminalNode;
	public ASSIGN(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.ASSIGN);
		} else {
			return this.getToken(Python3Parser.ASSIGN, i);
		}
	}
	public test(): TestContext[];
	public test(i: number): TestContext;
	public test(i?: number): TestContext | TestContext[] {
		if (i === undefined) {
			return this.getRuleContexts(TestContext);
		} else {
			return this.getRuleContext(i, TestContext);
		}
	}
	public COMMA(): TerminalNode[];
	public COMMA(i: number): TerminalNode;
	public COMMA(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.COMMA);
		} else {
			return this.getToken(Python3Parser.COMMA, i);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_typedargslist; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterTypedargslist) {
			listener.enterTypedargslist(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitTypedargslist) {
			listener.exitTypedargslist(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitTypedargslist) {
			return visitor.visitTypedargslist(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class TfpdefContext extends ParserRuleContext {
	public NAME(): TerminalNode { return this.getToken(Python3Parser.NAME, 0); }
	public COLON(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.COLON, 0); }
	public test(): TestContext | undefined {
		return this.tryGetRuleContext(0, TestContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_tfpdef; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterTfpdef) {
			listener.enterTfpdef(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitTfpdef) {
			listener.exitTfpdef(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitTfpdef) {
			return visitor.visitTfpdef(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class VarargslistContext extends ParserRuleContext {
	public vfpdef(): VfpdefContext[];
	public vfpdef(i: number): VfpdefContext;
	public vfpdef(i?: number): VfpdefContext | VfpdefContext[] {
		if (i === undefined) {
			return this.getRuleContexts(VfpdefContext);
		} else {
			return this.getRuleContext(i, VfpdefContext);
		}
	}
	public STAR(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.STAR, 0); }
	public POWER(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.POWER, 0); }
	public ASSIGN(): TerminalNode[];
	public ASSIGN(i: number): TerminalNode;
	public ASSIGN(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.ASSIGN);
		} else {
			return this.getToken(Python3Parser.ASSIGN, i);
		}
	}
	public test(): TestContext[];
	public test(i: number): TestContext;
	public test(i?: number): TestContext | TestContext[] {
		if (i === undefined) {
			return this.getRuleContexts(TestContext);
		} else {
			return this.getRuleContext(i, TestContext);
		}
	}
	public COMMA(): TerminalNode[];
	public COMMA(i: number): TerminalNode;
	public COMMA(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.COMMA);
		} else {
			return this.getToken(Python3Parser.COMMA, i);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_varargslist; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterVarargslist) {
			listener.enterVarargslist(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitVarargslist) {
			listener.exitVarargslist(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitVarargslist) {
			return visitor.visitVarargslist(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class VfpdefContext extends ParserRuleContext {
	public NAME(): TerminalNode { return this.getToken(Python3Parser.NAME, 0); }
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_vfpdef; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterVfpdef) {
			listener.enterVfpdef(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitVfpdef) {
			listener.exitVfpdef(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitVfpdef) {
			return visitor.visitVfpdef(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class StmtContext extends ParserRuleContext {
	public simple_stmt(): Simple_stmtContext | undefined {
		return this.tryGetRuleContext(0, Simple_stmtContext);
	}
	public compound_stmt(): Compound_stmtContext | undefined {
		return this.tryGetRuleContext(0, Compound_stmtContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_stmt; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterStmt) {
			listener.enterStmt(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitStmt) {
			listener.exitStmt(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitStmt) {
			return visitor.visitStmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Simple_stmtContext extends ParserRuleContext {
	public small_stmt(): Small_stmtContext[];
	public small_stmt(i: number): Small_stmtContext;
	public small_stmt(i?: number): Small_stmtContext | Small_stmtContext[] {
		if (i === undefined) {
			return this.getRuleContexts(Small_stmtContext);
		} else {
			return this.getRuleContext(i, Small_stmtContext);
		}
	}
	public NEWLINE(): TerminalNode { return this.getToken(Python3Parser.NEWLINE, 0); }
	public SEMI_COLON(): TerminalNode[];
	public SEMI_COLON(i: number): TerminalNode;
	public SEMI_COLON(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.SEMI_COLON);
		} else {
			return this.getToken(Python3Parser.SEMI_COLON, i);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_simple_stmt; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterSimple_stmt) {
			listener.enterSimple_stmt(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitSimple_stmt) {
			listener.exitSimple_stmt(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitSimple_stmt) {
			return visitor.visitSimple_stmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Small_stmtContext extends ParserRuleContext {
	public expr_stmt(): Expr_stmtContext | undefined {
		return this.tryGetRuleContext(0, Expr_stmtContext);
	}
	public del_stmt(): Del_stmtContext | undefined {
		return this.tryGetRuleContext(0, Del_stmtContext);
	}
	public pass_stmt(): Pass_stmtContext | undefined {
		return this.tryGetRuleContext(0, Pass_stmtContext);
	}
	public flow_stmt(): Flow_stmtContext | undefined {
		return this.tryGetRuleContext(0, Flow_stmtContext);
	}
	public import_stmt(): Import_stmtContext | undefined {
		return this.tryGetRuleContext(0, Import_stmtContext);
	}
	public global_stmt(): Global_stmtContext | undefined {
		return this.tryGetRuleContext(0, Global_stmtContext);
	}
	public nonlocal_stmt(): Nonlocal_stmtContext | undefined {
		return this.tryGetRuleContext(0, Nonlocal_stmtContext);
	}
	public assert_stmt(): Assert_stmtContext | undefined {
		return this.tryGetRuleContext(0, Assert_stmtContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_small_stmt; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterSmall_stmt) {
			listener.enterSmall_stmt(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitSmall_stmt) {
			listener.exitSmall_stmt(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitSmall_stmt) {
			return visitor.visitSmall_stmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Expr_stmtContext extends ParserRuleContext {
	public testlist_star_expr(): Testlist_star_exprContext {
		return this.getRuleContext(0, Testlist_star_exprContext);
	}
	public annassign(): AnnassignContext | undefined {
		return this.tryGetRuleContext(0, AnnassignContext);
	}
	public augassign(): AugassignContext | undefined {
		return this.tryGetRuleContext(0, AugassignContext);
	}
	public simple_assign(): Simple_assignContext | undefined {
		return this.tryGetRuleContext(0, Simple_assignContext);
	}
	public yield_expr(): Yield_exprContext | undefined {
		return this.tryGetRuleContext(0, Yield_exprContext);
	}
	public testlist(): TestlistContext | undefined {
		return this.tryGetRuleContext(0, TestlistContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_expr_stmt; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterExpr_stmt) {
			listener.enterExpr_stmt(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitExpr_stmt) {
			listener.exitExpr_stmt(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitExpr_stmt) {
			return visitor.visitExpr_stmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Simple_assignContext extends ParserRuleContext {
	public ASSIGN(): TerminalNode[];
	public ASSIGN(i: number): TerminalNode;
	public ASSIGN(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.ASSIGN);
		} else {
			return this.getToken(Python3Parser.ASSIGN, i);
		}
	}
	public yield_expr(): Yield_exprContext[];
	public yield_expr(i: number): Yield_exprContext;
	public yield_expr(i?: number): Yield_exprContext | Yield_exprContext[] {
		if (i === undefined) {
			return this.getRuleContexts(Yield_exprContext);
		} else {
			return this.getRuleContext(i, Yield_exprContext);
		}
	}
	public testlist_star_expr(): Testlist_star_exprContext[];
	public testlist_star_expr(i: number): Testlist_star_exprContext;
	public testlist_star_expr(i?: number): Testlist_star_exprContext | Testlist_star_exprContext[] {
		if (i === undefined) {
			return this.getRuleContexts(Testlist_star_exprContext);
		} else {
			return this.getRuleContext(i, Testlist_star_exprContext);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_simple_assign; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterSimple_assign) {
			listener.enterSimple_assign(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitSimple_assign) {
			listener.exitSimple_assign(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitSimple_assign) {
			return visitor.visitSimple_assign(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class AnnassignContext extends ParserRuleContext {
	public COLON(): TerminalNode { return this.getToken(Python3Parser.COLON, 0); }
	public test(): TestContext[];
	public test(i: number): TestContext;
	public test(i?: number): TestContext | TestContext[] {
		if (i === undefined) {
			return this.getRuleContexts(TestContext);
		} else {
			return this.getRuleContext(i, TestContext);
		}
	}
	public ASSIGN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.ASSIGN, 0); }
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_annassign; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterAnnassign) {
			listener.enterAnnassign(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitAnnassign) {
			listener.exitAnnassign(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitAnnassign) {
			return visitor.visitAnnassign(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Testlist_star_exprContext extends ParserRuleContext {
	public test(): TestContext[];
	public test(i: number): TestContext;
	public test(i?: number): TestContext | TestContext[] {
		if (i === undefined) {
			return this.getRuleContexts(TestContext);
		} else {
			return this.getRuleContext(i, TestContext);
		}
	}
	public star_expr(): Star_exprContext[];
	public star_expr(i: number): Star_exprContext;
	public star_expr(i?: number): Star_exprContext | Star_exprContext[] {
		if (i === undefined) {
			return this.getRuleContexts(Star_exprContext);
		} else {
			return this.getRuleContext(i, Star_exprContext);
		}
	}
	public COMMA(): TerminalNode[];
	public COMMA(i: number): TerminalNode;
	public COMMA(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.COMMA);
		} else {
			return this.getToken(Python3Parser.COMMA, i);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_testlist_star_expr; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterTestlist_star_expr) {
			listener.enterTestlist_star_expr(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitTestlist_star_expr) {
			listener.exitTestlist_star_expr(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitTestlist_star_expr) {
			return visitor.visitTestlist_star_expr(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class AugassignContext extends ParserRuleContext {
	public ADD_ASSIGN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.ADD_ASSIGN, 0); }
	public SUB_ASSIGN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.SUB_ASSIGN, 0); }
	public MULT_ASSIGN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.MULT_ASSIGN, 0); }
	public AT_ASSIGN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.AT_ASSIGN, 0); }
	public DIV_ASSIGN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.DIV_ASSIGN, 0); }
	public MOD_ASSIGN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.MOD_ASSIGN, 0); }
	public AND_ASSIGN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.AND_ASSIGN, 0); }
	public OR_ASSIGN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.OR_ASSIGN, 0); }
	public XOR_ASSIGN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.XOR_ASSIGN, 0); }
	public LEFT_SHIFT_ASSIGN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.LEFT_SHIFT_ASSIGN, 0); }
	public RIGHT_SHIFT_ASSIGN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.RIGHT_SHIFT_ASSIGN, 0); }
	public POWER_ASSIGN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.POWER_ASSIGN, 0); }
	public IDIV_ASSIGN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.IDIV_ASSIGN, 0); }
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_augassign; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterAugassign) {
			listener.enterAugassign(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitAugassign) {
			listener.exitAugassign(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitAugassign) {
			return visitor.visitAugassign(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Del_stmtContext extends ParserRuleContext {
	public DEL(): TerminalNode { return this.getToken(Python3Parser.DEL, 0); }
	public exprlist(): ExprlistContext {
		return this.getRuleContext(0, ExprlistContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_del_stmt; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterDel_stmt) {
			listener.enterDel_stmt(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitDel_stmt) {
			listener.exitDel_stmt(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitDel_stmt) {
			return visitor.visitDel_stmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Pass_stmtContext extends ParserRuleContext {
	public PASS(): TerminalNode { return this.getToken(Python3Parser.PASS, 0); }
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_pass_stmt; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterPass_stmt) {
			listener.enterPass_stmt(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitPass_stmt) {
			listener.exitPass_stmt(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitPass_stmt) {
			return visitor.visitPass_stmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Flow_stmtContext extends ParserRuleContext {
	public break_stmt(): Break_stmtContext | undefined {
		return this.tryGetRuleContext(0, Break_stmtContext);
	}
	public continue_stmt(): Continue_stmtContext | undefined {
		return this.tryGetRuleContext(0, Continue_stmtContext);
	}
	public return_stmt(): Return_stmtContext | undefined {
		return this.tryGetRuleContext(0, Return_stmtContext);
	}
	public raise_stmt(): Raise_stmtContext | undefined {
		return this.tryGetRuleContext(0, Raise_stmtContext);
	}
	public yield_stmt(): Yield_stmtContext | undefined {
		return this.tryGetRuleContext(0, Yield_stmtContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_flow_stmt; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterFlow_stmt) {
			listener.enterFlow_stmt(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitFlow_stmt) {
			listener.exitFlow_stmt(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitFlow_stmt) {
			return visitor.visitFlow_stmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Break_stmtContext extends ParserRuleContext {
	public BREAK(): TerminalNode { return this.getToken(Python3Parser.BREAK, 0); }
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_break_stmt; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterBreak_stmt) {
			listener.enterBreak_stmt(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitBreak_stmt) {
			listener.exitBreak_stmt(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitBreak_stmt) {
			return visitor.visitBreak_stmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Continue_stmtContext extends ParserRuleContext {
	public CONTINUE(): TerminalNode { return this.getToken(Python3Parser.CONTINUE, 0); }
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_continue_stmt; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterContinue_stmt) {
			listener.enterContinue_stmt(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitContinue_stmt) {
			listener.exitContinue_stmt(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitContinue_stmt) {
			return visitor.visitContinue_stmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Return_stmtContext extends ParserRuleContext {
	public RETURN(): TerminalNode { return this.getToken(Python3Parser.RETURN, 0); }
	public testlist(): TestlistContext | undefined {
		return this.tryGetRuleContext(0, TestlistContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_return_stmt; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterReturn_stmt) {
			listener.enterReturn_stmt(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitReturn_stmt) {
			listener.exitReturn_stmt(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitReturn_stmt) {
			return visitor.visitReturn_stmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Yield_stmtContext extends ParserRuleContext {
	public yield_expr(): Yield_exprContext {
		return this.getRuleContext(0, Yield_exprContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_yield_stmt; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterYield_stmt) {
			listener.enterYield_stmt(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitYield_stmt) {
			listener.exitYield_stmt(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitYield_stmt) {
			return visitor.visitYield_stmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Raise_stmtContext extends ParserRuleContext {
	public RAISE(): TerminalNode { return this.getToken(Python3Parser.RAISE, 0); }
	public test(): TestContext[];
	public test(i: number): TestContext;
	public test(i?: number): TestContext | TestContext[] {
		if (i === undefined) {
			return this.getRuleContexts(TestContext);
		} else {
			return this.getRuleContext(i, TestContext);
		}
	}
	public FROM(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.FROM, 0); }
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_raise_stmt; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterRaise_stmt) {
			listener.enterRaise_stmt(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitRaise_stmt) {
			listener.exitRaise_stmt(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitRaise_stmt) {
			return visitor.visitRaise_stmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Import_stmtContext extends ParserRuleContext {
	public import_name(): Import_nameContext | undefined {
		return this.tryGetRuleContext(0, Import_nameContext);
	}
	public import_from(): Import_fromContext | undefined {
		return this.tryGetRuleContext(0, Import_fromContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_import_stmt; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterImport_stmt) {
			listener.enterImport_stmt(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitImport_stmt) {
			listener.exitImport_stmt(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitImport_stmt) {
			return visitor.visitImport_stmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Import_nameContext extends ParserRuleContext {
	public IMPORT(): TerminalNode { return this.getToken(Python3Parser.IMPORT, 0); }
	public dotted_as_names(): Dotted_as_namesContext {
		return this.getRuleContext(0, Dotted_as_namesContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_import_name; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterImport_name) {
			listener.enterImport_name(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitImport_name) {
			listener.exitImport_name(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitImport_name) {
			return visitor.visitImport_name(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Import_fromContext extends ParserRuleContext {
	public FROM(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.FROM, 0); }
	public IMPORT(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.IMPORT, 0); }
	public dotted_name(): Dotted_nameContext | undefined {
		return this.tryGetRuleContext(0, Dotted_nameContext);
	}
	public STAR(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.STAR, 0); }
	public OPEN_PAREN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.OPEN_PAREN, 0); }
	public import_as_names(): Import_as_namesContext | undefined {
		return this.tryGetRuleContext(0, Import_as_namesContext);
	}
	public CLOSE_PAREN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.CLOSE_PAREN, 0); }
	public DOT(): TerminalNode[];
	public DOT(i: number): TerminalNode;
	public DOT(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.DOT);
		} else {
			return this.getToken(Python3Parser.DOT, i);
		}
	}
	public ELLIPSIS(): TerminalNode[];
	public ELLIPSIS(i: number): TerminalNode;
	public ELLIPSIS(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.ELLIPSIS);
		} else {
			return this.getToken(Python3Parser.ELLIPSIS, i);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_import_from; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterImport_from) {
			listener.enterImport_from(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitImport_from) {
			listener.exitImport_from(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitImport_from) {
			return visitor.visitImport_from(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Import_as_nameContext extends ParserRuleContext {
	public NAME(): TerminalNode[];
	public NAME(i: number): TerminalNode;
	public NAME(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.NAME);
		} else {
			return this.getToken(Python3Parser.NAME, i);
		}
	}
	public AS(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.AS, 0); }
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_import_as_name; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterImport_as_name) {
			listener.enterImport_as_name(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitImport_as_name) {
			listener.exitImport_as_name(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitImport_as_name) {
			return visitor.visitImport_as_name(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Dotted_as_nameContext extends ParserRuleContext {
	public dotted_name(): Dotted_nameContext {
		return this.getRuleContext(0, Dotted_nameContext);
	}
	public AS(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.AS, 0); }
	public NAME(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.NAME, 0); }
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_dotted_as_name; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterDotted_as_name) {
			listener.enterDotted_as_name(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitDotted_as_name) {
			listener.exitDotted_as_name(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitDotted_as_name) {
			return visitor.visitDotted_as_name(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Import_as_namesContext extends ParserRuleContext {
	public import_as_name(): Import_as_nameContext[];
	public import_as_name(i: number): Import_as_nameContext;
	public import_as_name(i?: number): Import_as_nameContext | Import_as_nameContext[] {
		if (i === undefined) {
			return this.getRuleContexts(Import_as_nameContext);
		} else {
			return this.getRuleContext(i, Import_as_nameContext);
		}
	}
	public COMMA(): TerminalNode[];
	public COMMA(i: number): TerminalNode;
	public COMMA(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.COMMA);
		} else {
			return this.getToken(Python3Parser.COMMA, i);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_import_as_names; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterImport_as_names) {
			listener.enterImport_as_names(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitImport_as_names) {
			listener.exitImport_as_names(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitImport_as_names) {
			return visitor.visitImport_as_names(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Dotted_as_namesContext extends ParserRuleContext {
	public dotted_as_name(): Dotted_as_nameContext[];
	public dotted_as_name(i: number): Dotted_as_nameContext;
	public dotted_as_name(i?: number): Dotted_as_nameContext | Dotted_as_nameContext[] {
		if (i === undefined) {
			return this.getRuleContexts(Dotted_as_nameContext);
		} else {
			return this.getRuleContext(i, Dotted_as_nameContext);
		}
	}
	public COMMA(): TerminalNode[];
	public COMMA(i: number): TerminalNode;
	public COMMA(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.COMMA);
		} else {
			return this.getToken(Python3Parser.COMMA, i);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_dotted_as_names; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterDotted_as_names) {
			listener.enterDotted_as_names(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitDotted_as_names) {
			listener.exitDotted_as_names(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitDotted_as_names) {
			return visitor.visitDotted_as_names(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Dotted_nameContext extends ParserRuleContext {
	public NAME(): TerminalNode[];
	public NAME(i: number): TerminalNode;
	public NAME(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.NAME);
		} else {
			return this.getToken(Python3Parser.NAME, i);
		}
	}
	public DOT(): TerminalNode[];
	public DOT(i: number): TerminalNode;
	public DOT(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.DOT);
		} else {
			return this.getToken(Python3Parser.DOT, i);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_dotted_name; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterDotted_name) {
			listener.enterDotted_name(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitDotted_name) {
			listener.exitDotted_name(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitDotted_name) {
			return visitor.visitDotted_name(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Global_stmtContext extends ParserRuleContext {
	public GLOBAL(): TerminalNode { return this.getToken(Python3Parser.GLOBAL, 0); }
	public NAME(): TerminalNode[];
	public NAME(i: number): TerminalNode;
	public NAME(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.NAME);
		} else {
			return this.getToken(Python3Parser.NAME, i);
		}
	}
	public COMMA(): TerminalNode[];
	public COMMA(i: number): TerminalNode;
	public COMMA(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.COMMA);
		} else {
			return this.getToken(Python3Parser.COMMA, i);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_global_stmt; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterGlobal_stmt) {
			listener.enterGlobal_stmt(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitGlobal_stmt) {
			listener.exitGlobal_stmt(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitGlobal_stmt) {
			return visitor.visitGlobal_stmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Nonlocal_stmtContext extends ParserRuleContext {
	public NONLOCAL(): TerminalNode { return this.getToken(Python3Parser.NONLOCAL, 0); }
	public NAME(): TerminalNode[];
	public NAME(i: number): TerminalNode;
	public NAME(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.NAME);
		} else {
			return this.getToken(Python3Parser.NAME, i);
		}
	}
	public COMMA(): TerminalNode[];
	public COMMA(i: number): TerminalNode;
	public COMMA(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.COMMA);
		} else {
			return this.getToken(Python3Parser.COMMA, i);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_nonlocal_stmt; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterNonlocal_stmt) {
			listener.enterNonlocal_stmt(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitNonlocal_stmt) {
			listener.exitNonlocal_stmt(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitNonlocal_stmt) {
			return visitor.visitNonlocal_stmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Assert_stmtContext extends ParserRuleContext {
	public ASSERT(): TerminalNode { return this.getToken(Python3Parser.ASSERT, 0); }
	public test(): TestContext[];
	public test(i: number): TestContext;
	public test(i?: number): TestContext | TestContext[] {
		if (i === undefined) {
			return this.getRuleContexts(TestContext);
		} else {
			return this.getRuleContext(i, TestContext);
		}
	}
	public COMMA(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.COMMA, 0); }
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_assert_stmt; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterAssert_stmt) {
			listener.enterAssert_stmt(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitAssert_stmt) {
			listener.exitAssert_stmt(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitAssert_stmt) {
			return visitor.visitAssert_stmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Compound_stmtContext extends ParserRuleContext {
	public if_stmt(): If_stmtContext | undefined {
		return this.tryGetRuleContext(0, If_stmtContext);
	}
	public while_stmt(): While_stmtContext | undefined {
		return this.tryGetRuleContext(0, While_stmtContext);
	}
	public for_stmt(): For_stmtContext | undefined {
		return this.tryGetRuleContext(0, For_stmtContext);
	}
	public try_stmt(): Try_stmtContext | undefined {
		return this.tryGetRuleContext(0, Try_stmtContext);
	}
	public with_stmt(): With_stmtContext | undefined {
		return this.tryGetRuleContext(0, With_stmtContext);
	}
	public funcdef(): FuncdefContext | undefined {
		return this.tryGetRuleContext(0, FuncdefContext);
	}
	public classdef(): ClassdefContext | undefined {
		return this.tryGetRuleContext(0, ClassdefContext);
	}
	public decorated(): DecoratedContext | undefined {
		return this.tryGetRuleContext(0, DecoratedContext);
	}
	public async_stmt(): Async_stmtContext | undefined {
		return this.tryGetRuleContext(0, Async_stmtContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_compound_stmt; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterCompound_stmt) {
			listener.enterCompound_stmt(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitCompound_stmt) {
			listener.exitCompound_stmt(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitCompound_stmt) {
			return visitor.visitCompound_stmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Async_stmtContext extends ParserRuleContext {
	public ASYNC(): TerminalNode { return this.getToken(Python3Parser.ASYNC, 0); }
	public funcdef(): FuncdefContext | undefined {
		return this.tryGetRuleContext(0, FuncdefContext);
	}
	public with_stmt(): With_stmtContext | undefined {
		return this.tryGetRuleContext(0, With_stmtContext);
	}
	public for_stmt(): For_stmtContext | undefined {
		return this.tryGetRuleContext(0, For_stmtContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_async_stmt; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterAsync_stmt) {
			listener.enterAsync_stmt(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitAsync_stmt) {
			listener.exitAsync_stmt(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitAsync_stmt) {
			return visitor.visitAsync_stmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class If_stmtContext extends ParserRuleContext {
	public IF(): TerminalNode { return this.getToken(Python3Parser.IF, 0); }
	public test(): TestContext[];
	public test(i: number): TestContext;
	public test(i?: number): TestContext | TestContext[] {
		if (i === undefined) {
			return this.getRuleContexts(TestContext);
		} else {
			return this.getRuleContext(i, TestContext);
		}
	}
	public COLON(): TerminalNode[];
	public COLON(i: number): TerminalNode;
	public COLON(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.COLON);
		} else {
			return this.getToken(Python3Parser.COLON, i);
		}
	}
	public suite(): SuiteContext[];
	public suite(i: number): SuiteContext;
	public suite(i?: number): SuiteContext | SuiteContext[] {
		if (i === undefined) {
			return this.getRuleContexts(SuiteContext);
		} else {
			return this.getRuleContext(i, SuiteContext);
		}
	}
	public ELIF(): TerminalNode[];
	public ELIF(i: number): TerminalNode;
	public ELIF(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.ELIF);
		} else {
			return this.getToken(Python3Parser.ELIF, i);
		}
	}
	public ELSE(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.ELSE, 0); }
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_if_stmt; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterIf_stmt) {
			listener.enterIf_stmt(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitIf_stmt) {
			listener.exitIf_stmt(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitIf_stmt) {
			return visitor.visitIf_stmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class While_stmtContext extends ParserRuleContext {
	public WHILE(): TerminalNode { return this.getToken(Python3Parser.WHILE, 0); }
	public test(): TestContext {
		return this.getRuleContext(0, TestContext);
	}
	public COLON(): TerminalNode[];
	public COLON(i: number): TerminalNode;
	public COLON(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.COLON);
		} else {
			return this.getToken(Python3Parser.COLON, i);
		}
	}
	public suite(): SuiteContext[];
	public suite(i: number): SuiteContext;
	public suite(i?: number): SuiteContext | SuiteContext[] {
		if (i === undefined) {
			return this.getRuleContexts(SuiteContext);
		} else {
			return this.getRuleContext(i, SuiteContext);
		}
	}
	public ELSE(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.ELSE, 0); }
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_while_stmt; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterWhile_stmt) {
			listener.enterWhile_stmt(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitWhile_stmt) {
			listener.exitWhile_stmt(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitWhile_stmt) {
			return visitor.visitWhile_stmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class For_stmtContext extends ParserRuleContext {
	public FOR(): TerminalNode { return this.getToken(Python3Parser.FOR, 0); }
	public exprlist(): ExprlistContext {
		return this.getRuleContext(0, ExprlistContext);
	}
	public IN(): TerminalNode { return this.getToken(Python3Parser.IN, 0); }
	public testlist(): TestlistContext {
		return this.getRuleContext(0, TestlistContext);
	}
	public COLON(): TerminalNode[];
	public COLON(i: number): TerminalNode;
	public COLON(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.COLON);
		} else {
			return this.getToken(Python3Parser.COLON, i);
		}
	}
	public suite(): SuiteContext[];
	public suite(i: number): SuiteContext;
	public suite(i?: number): SuiteContext | SuiteContext[] {
		if (i === undefined) {
			return this.getRuleContexts(SuiteContext);
		} else {
			return this.getRuleContext(i, SuiteContext);
		}
	}
	public ELSE(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.ELSE, 0); }
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_for_stmt; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterFor_stmt) {
			listener.enterFor_stmt(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitFor_stmt) {
			listener.exitFor_stmt(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitFor_stmt) {
			return visitor.visitFor_stmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Try_stmtContext extends ParserRuleContext {
	public TRY(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.TRY, 0); }
	public COLON(): TerminalNode[];
	public COLON(i: number): TerminalNode;
	public COLON(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.COLON);
		} else {
			return this.getToken(Python3Parser.COLON, i);
		}
	}
	public suite(): SuiteContext[];
	public suite(i: number): SuiteContext;
	public suite(i?: number): SuiteContext | SuiteContext[] {
		if (i === undefined) {
			return this.getRuleContexts(SuiteContext);
		} else {
			return this.getRuleContext(i, SuiteContext);
		}
	}
	public FINALLY(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.FINALLY, 0); }
	public except_clause(): Except_clauseContext[];
	public except_clause(i: number): Except_clauseContext;
	public except_clause(i?: number): Except_clauseContext | Except_clauseContext[] {
		if (i === undefined) {
			return this.getRuleContexts(Except_clauseContext);
		} else {
			return this.getRuleContext(i, Except_clauseContext);
		}
	}
	public ELSE(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.ELSE, 0); }
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_try_stmt; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterTry_stmt) {
			listener.enterTry_stmt(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitTry_stmt) {
			listener.exitTry_stmt(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitTry_stmt) {
			return visitor.visitTry_stmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class With_stmtContext extends ParserRuleContext {
	public WITH(): TerminalNode { return this.getToken(Python3Parser.WITH, 0); }
	public with_item(): With_itemContext[];
	public with_item(i: number): With_itemContext;
	public with_item(i?: number): With_itemContext | With_itemContext[] {
		if (i === undefined) {
			return this.getRuleContexts(With_itemContext);
		} else {
			return this.getRuleContext(i, With_itemContext);
		}
	}
	public COLON(): TerminalNode { return this.getToken(Python3Parser.COLON, 0); }
	public suite(): SuiteContext {
		return this.getRuleContext(0, SuiteContext);
	}
	public COMMA(): TerminalNode[];
	public COMMA(i: number): TerminalNode;
	public COMMA(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.COMMA);
		} else {
			return this.getToken(Python3Parser.COMMA, i);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_with_stmt; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterWith_stmt) {
			listener.enterWith_stmt(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitWith_stmt) {
			listener.exitWith_stmt(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitWith_stmt) {
			return visitor.visitWith_stmt(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class With_itemContext extends ParserRuleContext {
	public test(): TestContext {
		return this.getRuleContext(0, TestContext);
	}
	public AS(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.AS, 0); }
	public expr(): ExprContext | undefined {
		return this.tryGetRuleContext(0, ExprContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_with_item; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterWith_item) {
			listener.enterWith_item(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitWith_item) {
			listener.exitWith_item(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitWith_item) {
			return visitor.visitWith_item(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Except_clauseContext extends ParserRuleContext {
	public EXCEPT(): TerminalNode { return this.getToken(Python3Parser.EXCEPT, 0); }
	public test(): TestContext | undefined {
		return this.tryGetRuleContext(0, TestContext);
	}
	public AS(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.AS, 0); }
	public NAME(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.NAME, 0); }
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_except_clause; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterExcept_clause) {
			listener.enterExcept_clause(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitExcept_clause) {
			listener.exitExcept_clause(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitExcept_clause) {
			return visitor.visitExcept_clause(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class SuiteContext extends ParserRuleContext {
	public simple_stmt(): Simple_stmtContext | undefined {
		return this.tryGetRuleContext(0, Simple_stmtContext);
	}
	public NEWLINE(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.NEWLINE, 0); }
	public INDENT(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.INDENT, 0); }
	public DEDENT(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.DEDENT, 0); }
	public stmt(): StmtContext[];
	public stmt(i: number): StmtContext;
	public stmt(i?: number): StmtContext | StmtContext[] {
		if (i === undefined) {
			return this.getRuleContexts(StmtContext);
		} else {
			return this.getRuleContext(i, StmtContext);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_suite; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterSuite) {
			listener.enterSuite(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitSuite) {
			listener.exitSuite(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitSuite) {
			return visitor.visitSuite(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class TestContext extends ParserRuleContext {
	public or_test(): Or_testContext[];
	public or_test(i: number): Or_testContext;
	public or_test(i?: number): Or_testContext | Or_testContext[] {
		if (i === undefined) {
			return this.getRuleContexts(Or_testContext);
		} else {
			return this.getRuleContext(i, Or_testContext);
		}
	}
	public IF(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.IF, 0); }
	public ELSE(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.ELSE, 0); }
	public test(): TestContext | undefined {
		return this.tryGetRuleContext(0, TestContext);
	}
	public lambdef(): LambdefContext | undefined {
		return this.tryGetRuleContext(0, LambdefContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_test; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterTest) {
			listener.enterTest(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitTest) {
			listener.exitTest(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitTest) {
			return visitor.visitTest(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Test_nocondContext extends ParserRuleContext {
	public or_test(): Or_testContext | undefined {
		return this.tryGetRuleContext(0, Or_testContext);
	}
	public lambdef_nocond(): Lambdef_nocondContext | undefined {
		return this.tryGetRuleContext(0, Lambdef_nocondContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_test_nocond; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterTest_nocond) {
			listener.enterTest_nocond(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitTest_nocond) {
			listener.exitTest_nocond(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitTest_nocond) {
			return visitor.visitTest_nocond(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class LambdefContext extends ParserRuleContext {
	public LAMBDA(): TerminalNode { return this.getToken(Python3Parser.LAMBDA, 0); }
	public COLON(): TerminalNode { return this.getToken(Python3Parser.COLON, 0); }
	public test(): TestContext {
		return this.getRuleContext(0, TestContext);
	}
	public varargslist(): VarargslistContext | undefined {
		return this.tryGetRuleContext(0, VarargslistContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_lambdef; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterLambdef) {
			listener.enterLambdef(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitLambdef) {
			listener.exitLambdef(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitLambdef) {
			return visitor.visitLambdef(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Lambdef_nocondContext extends ParserRuleContext {
	public LAMBDA(): TerminalNode { return this.getToken(Python3Parser.LAMBDA, 0); }
	public COLON(): TerminalNode { return this.getToken(Python3Parser.COLON, 0); }
	public test_nocond(): Test_nocondContext {
		return this.getRuleContext(0, Test_nocondContext);
	}
	public varargslist(): VarargslistContext | undefined {
		return this.tryGetRuleContext(0, VarargslistContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_lambdef_nocond; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterLambdef_nocond) {
			listener.enterLambdef_nocond(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitLambdef_nocond) {
			listener.exitLambdef_nocond(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitLambdef_nocond) {
			return visitor.visitLambdef_nocond(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Or_testContext extends ParserRuleContext {
	public and_test(): And_testContext[];
	public and_test(i: number): And_testContext;
	public and_test(i?: number): And_testContext | And_testContext[] {
		if (i === undefined) {
			return this.getRuleContexts(And_testContext);
		} else {
			return this.getRuleContext(i, And_testContext);
		}
	}
	public OR(): TerminalNode[];
	public OR(i: number): TerminalNode;
	public OR(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.OR);
		} else {
			return this.getToken(Python3Parser.OR, i);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_or_test; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterOr_test) {
			listener.enterOr_test(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitOr_test) {
			listener.exitOr_test(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitOr_test) {
			return visitor.visitOr_test(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class And_testContext extends ParserRuleContext {
	public not_test(): Not_testContext[];
	public not_test(i: number): Not_testContext;
	public not_test(i?: number): Not_testContext | Not_testContext[] {
		if (i === undefined) {
			return this.getRuleContexts(Not_testContext);
		} else {
			return this.getRuleContext(i, Not_testContext);
		}
	}
	public AND(): TerminalNode[];
	public AND(i: number): TerminalNode;
	public AND(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.AND);
		} else {
			return this.getToken(Python3Parser.AND, i);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_and_test; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterAnd_test) {
			listener.enterAnd_test(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitAnd_test) {
			listener.exitAnd_test(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitAnd_test) {
			return visitor.visitAnd_test(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Not_testContext extends ParserRuleContext {
	public NOT(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.NOT, 0); }
	public not_test(): Not_testContext | undefined {
		return this.tryGetRuleContext(0, Not_testContext);
	}
	public comparison(): ComparisonContext | undefined {
		return this.tryGetRuleContext(0, ComparisonContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_not_test; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterNot_test) {
			listener.enterNot_test(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitNot_test) {
			listener.exitNot_test(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitNot_test) {
			return visitor.visitNot_test(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class ComparisonContext extends ParserRuleContext {
	public expr(): ExprContext[];
	public expr(i: number): ExprContext;
	public expr(i?: number): ExprContext | ExprContext[] {
		if (i === undefined) {
			return this.getRuleContexts(ExprContext);
		} else {
			return this.getRuleContext(i, ExprContext);
		}
	}
	public comp_op(): Comp_opContext[];
	public comp_op(i: number): Comp_opContext;
	public comp_op(i?: number): Comp_opContext | Comp_opContext[] {
		if (i === undefined) {
			return this.getRuleContexts(Comp_opContext);
		} else {
			return this.getRuleContext(i, Comp_opContext);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_comparison; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterComparison) {
			listener.enterComparison(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitComparison) {
			listener.exitComparison(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitComparison) {
			return visitor.visitComparison(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Comp_opContext extends ParserRuleContext {
	public LESS_THAN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.LESS_THAN, 0); }
	public GREATER_THAN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.GREATER_THAN, 0); }
	public EQUALS(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.EQUALS, 0); }
	public GT_EQ(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.GT_EQ, 0); }
	public LT_EQ(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.LT_EQ, 0); }
	public NOT_EQ_1(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.NOT_EQ_1, 0); }
	public NOT_EQ_2(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.NOT_EQ_2, 0); }
	public IN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.IN, 0); }
	public NOT(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.NOT, 0); }
	public IS(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.IS, 0); }
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_comp_op; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterComp_op) {
			listener.enterComp_op(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitComp_op) {
			listener.exitComp_op(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitComp_op) {
			return visitor.visitComp_op(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Star_exprContext extends ParserRuleContext {
	public STAR(): TerminalNode { return this.getToken(Python3Parser.STAR, 0); }
	public expr(): ExprContext {
		return this.getRuleContext(0, ExprContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_star_expr; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterStar_expr) {
			listener.enterStar_expr(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitStar_expr) {
			listener.exitStar_expr(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitStar_expr) {
			return visitor.visitStar_expr(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class ExprContext extends ParserRuleContext {
	public xor_expr(): Xor_exprContext[];
	public xor_expr(i: number): Xor_exprContext;
	public xor_expr(i?: number): Xor_exprContext | Xor_exprContext[] {
		if (i === undefined) {
			return this.getRuleContexts(Xor_exprContext);
		} else {
			return this.getRuleContext(i, Xor_exprContext);
		}
	}
	public OR_OP(): TerminalNode[];
	public OR_OP(i: number): TerminalNode;
	public OR_OP(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.OR_OP);
		} else {
			return this.getToken(Python3Parser.OR_OP, i);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_expr; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterExpr) {
			listener.enterExpr(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitExpr) {
			listener.exitExpr(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitExpr) {
			return visitor.visitExpr(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Xor_exprContext extends ParserRuleContext {
	public and_expr(): And_exprContext[];
	public and_expr(i: number): And_exprContext;
	public and_expr(i?: number): And_exprContext | And_exprContext[] {
		if (i === undefined) {
			return this.getRuleContexts(And_exprContext);
		} else {
			return this.getRuleContext(i, And_exprContext);
		}
	}
	public XOR(): TerminalNode[];
	public XOR(i: number): TerminalNode;
	public XOR(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.XOR);
		} else {
			return this.getToken(Python3Parser.XOR, i);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_xor_expr; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterXor_expr) {
			listener.enterXor_expr(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitXor_expr) {
			listener.exitXor_expr(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitXor_expr) {
			return visitor.visitXor_expr(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class And_exprContext extends ParserRuleContext {
	public shift_expr(): Shift_exprContext[];
	public shift_expr(i: number): Shift_exprContext;
	public shift_expr(i?: number): Shift_exprContext | Shift_exprContext[] {
		if (i === undefined) {
			return this.getRuleContexts(Shift_exprContext);
		} else {
			return this.getRuleContext(i, Shift_exprContext);
		}
	}
	public AND_OP(): TerminalNode[];
	public AND_OP(i: number): TerminalNode;
	public AND_OP(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.AND_OP);
		} else {
			return this.getToken(Python3Parser.AND_OP, i);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_and_expr; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterAnd_expr) {
			listener.enterAnd_expr(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitAnd_expr) {
			listener.exitAnd_expr(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitAnd_expr) {
			return visitor.visitAnd_expr(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Shift_exprContext extends ParserRuleContext {
	public arith_expr(): Arith_exprContext[];
	public arith_expr(i: number): Arith_exprContext;
	public arith_expr(i?: number): Arith_exprContext | Arith_exprContext[] {
		if (i === undefined) {
			return this.getRuleContexts(Arith_exprContext);
		} else {
			return this.getRuleContext(i, Arith_exprContext);
		}
	}
	public LEFT_SHIFT(): TerminalNode[];
	public LEFT_SHIFT(i: number): TerminalNode;
	public LEFT_SHIFT(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.LEFT_SHIFT);
		} else {
			return this.getToken(Python3Parser.LEFT_SHIFT, i);
		}
	}
	public RIGHT_SHIFT(): TerminalNode[];
	public RIGHT_SHIFT(i: number): TerminalNode;
	public RIGHT_SHIFT(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.RIGHT_SHIFT);
		} else {
			return this.getToken(Python3Parser.RIGHT_SHIFT, i);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_shift_expr; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterShift_expr) {
			listener.enterShift_expr(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitShift_expr) {
			listener.exitShift_expr(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitShift_expr) {
			return visitor.visitShift_expr(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Arith_exprContext extends ParserRuleContext {
	public term(): TermContext[];
	public term(i: number): TermContext;
	public term(i?: number): TermContext | TermContext[] {
		if (i === undefined) {
			return this.getRuleContexts(TermContext);
		} else {
			return this.getRuleContext(i, TermContext);
		}
	}
	public ADD(): TerminalNode[];
	public ADD(i: number): TerminalNode;
	public ADD(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.ADD);
		} else {
			return this.getToken(Python3Parser.ADD, i);
		}
	}
	public MINUS(): TerminalNode[];
	public MINUS(i: number): TerminalNode;
	public MINUS(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.MINUS);
		} else {
			return this.getToken(Python3Parser.MINUS, i);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_arith_expr; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterArith_expr) {
			listener.enterArith_expr(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitArith_expr) {
			listener.exitArith_expr(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitArith_expr) {
			return visitor.visitArith_expr(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class TermContext extends ParserRuleContext {
	public factor(): FactorContext[];
	public factor(i: number): FactorContext;
	public factor(i?: number): FactorContext | FactorContext[] {
		if (i === undefined) {
			return this.getRuleContexts(FactorContext);
		} else {
			return this.getRuleContext(i, FactorContext);
		}
	}
	public STAR(): TerminalNode[];
	public STAR(i: number): TerminalNode;
	public STAR(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.STAR);
		} else {
			return this.getToken(Python3Parser.STAR, i);
		}
	}
	public AT(): TerminalNode[];
	public AT(i: number): TerminalNode;
	public AT(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.AT);
		} else {
			return this.getToken(Python3Parser.AT, i);
		}
	}
	public DIV(): TerminalNode[];
	public DIV(i: number): TerminalNode;
	public DIV(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.DIV);
		} else {
			return this.getToken(Python3Parser.DIV, i);
		}
	}
	public MOD(): TerminalNode[];
	public MOD(i: number): TerminalNode;
	public MOD(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.MOD);
		} else {
			return this.getToken(Python3Parser.MOD, i);
		}
	}
	public IDIV(): TerminalNode[];
	public IDIV(i: number): TerminalNode;
	public IDIV(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.IDIV);
		} else {
			return this.getToken(Python3Parser.IDIV, i);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_term; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterTerm) {
			listener.enterTerm(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitTerm) {
			listener.exitTerm(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitTerm) {
			return visitor.visitTerm(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class FactorContext extends ParserRuleContext {
	public factor(): FactorContext | undefined {
		return this.tryGetRuleContext(0, FactorContext);
	}
	public ADD(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.ADD, 0); }
	public MINUS(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.MINUS, 0); }
	public NOT_OP(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.NOT_OP, 0); }
	public power(): PowerContext | undefined {
		return this.tryGetRuleContext(0, PowerContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_factor; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterFactor) {
			listener.enterFactor(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitFactor) {
			listener.exitFactor(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitFactor) {
			return visitor.visitFactor(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class PowerContext extends ParserRuleContext {
	public atom_expr(): Atom_exprContext {
		return this.getRuleContext(0, Atom_exprContext);
	}
	public POWER(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.POWER, 0); }
	public factor(): FactorContext | undefined {
		return this.tryGetRuleContext(0, FactorContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_power; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterPower) {
			listener.enterPower(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitPower) {
			listener.exitPower(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitPower) {
			return visitor.visitPower(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Atom_exprContext extends ParserRuleContext {
	public atom(): AtomContext {
		return this.getRuleContext(0, AtomContext);
	}
	public AWAIT(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.AWAIT, 0); }
	public trailer(): TrailerContext[];
	public trailer(i: number): TrailerContext;
	public trailer(i?: number): TrailerContext | TrailerContext[] {
		if (i === undefined) {
			return this.getRuleContexts(TrailerContext);
		} else {
			return this.getRuleContext(i, TrailerContext);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_atom_expr; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterAtom_expr) {
			listener.enterAtom_expr(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitAtom_expr) {
			listener.exitAtom_expr(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitAtom_expr) {
			return visitor.visitAtom_expr(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class AtomContext extends ParserRuleContext {
	public OPEN_PAREN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.OPEN_PAREN, 0); }
	public CLOSE_PAREN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.CLOSE_PAREN, 0); }
	public OPEN_BRACK(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.OPEN_BRACK, 0); }
	public CLOSE_BRACK(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.CLOSE_BRACK, 0); }
	public OPEN_BRACE(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.OPEN_BRACE, 0); }
	public CLOSE_BRACE(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.CLOSE_BRACE, 0); }
	public NAME(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.NAME, 0); }
	public NUMBER(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.NUMBER, 0); }
	public ELLIPSIS(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.ELLIPSIS, 0); }
	public NONE(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.NONE, 0); }
	public TRUE(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.TRUE, 0); }
	public FALSE(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.FALSE, 0); }
	public yield_expr(): Yield_exprContext | undefined {
		return this.tryGetRuleContext(0, Yield_exprContext);
	}
	public testlist_comp(): Testlist_compContext | undefined {
		return this.tryGetRuleContext(0, Testlist_compContext);
	}
	public dictorsetmaker(): DictorsetmakerContext | undefined {
		return this.tryGetRuleContext(0, DictorsetmakerContext);
	}
	public STRING(): TerminalNode[];
	public STRING(i: number): TerminalNode;
	public STRING(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.STRING);
		} else {
			return this.getToken(Python3Parser.STRING, i);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_atom; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterAtom) {
			listener.enterAtom(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitAtom) {
			listener.exitAtom(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitAtom) {
			return visitor.visitAtom(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Testlist_compContext extends ParserRuleContext {
	public test(): TestContext[];
	public test(i: number): TestContext;
	public test(i?: number): TestContext | TestContext[] {
		if (i === undefined) {
			return this.getRuleContexts(TestContext);
		} else {
			return this.getRuleContext(i, TestContext);
		}
	}
	public star_expr(): Star_exprContext[];
	public star_expr(i: number): Star_exprContext;
	public star_expr(i?: number): Star_exprContext | Star_exprContext[] {
		if (i === undefined) {
			return this.getRuleContexts(Star_exprContext);
		} else {
			return this.getRuleContext(i, Star_exprContext);
		}
	}
	public comp_for(): Comp_forContext | undefined {
		return this.tryGetRuleContext(0, Comp_forContext);
	}
	public COMMA(): TerminalNode[];
	public COMMA(i: number): TerminalNode;
	public COMMA(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.COMMA);
		} else {
			return this.getToken(Python3Parser.COMMA, i);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_testlist_comp; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterTestlist_comp) {
			listener.enterTestlist_comp(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitTestlist_comp) {
			listener.exitTestlist_comp(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitTestlist_comp) {
			return visitor.visitTestlist_comp(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class TrailerContext extends ParserRuleContext {
	public OPEN_PAREN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.OPEN_PAREN, 0); }
	public CLOSE_PAREN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.CLOSE_PAREN, 0); }
	public arglist(): ArglistContext | undefined {
		return this.tryGetRuleContext(0, ArglistContext);
	}
	public OPEN_BRACK(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.OPEN_BRACK, 0); }
	public subscriptlist(): SubscriptlistContext | undefined {
		return this.tryGetRuleContext(0, SubscriptlistContext);
	}
	public CLOSE_BRACK(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.CLOSE_BRACK, 0); }
	public DOT(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.DOT, 0); }
	public NAME(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.NAME, 0); }
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_trailer; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterTrailer) {
			listener.enterTrailer(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitTrailer) {
			listener.exitTrailer(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitTrailer) {
			return visitor.visitTrailer(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class SubscriptlistContext extends ParserRuleContext {
	public subscript(): SubscriptContext[];
	public subscript(i: number): SubscriptContext;
	public subscript(i?: number): SubscriptContext | SubscriptContext[] {
		if (i === undefined) {
			return this.getRuleContexts(SubscriptContext);
		} else {
			return this.getRuleContext(i, SubscriptContext);
		}
	}
	public COMMA(): TerminalNode[];
	public COMMA(i: number): TerminalNode;
	public COMMA(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.COMMA);
		} else {
			return this.getToken(Python3Parser.COMMA, i);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_subscriptlist; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterSubscriptlist) {
			listener.enterSubscriptlist(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitSubscriptlist) {
			listener.exitSubscriptlist(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitSubscriptlist) {
			return visitor.visitSubscriptlist(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class SubscriptContext extends ParserRuleContext {
	public test(): TestContext[];
	public test(i: number): TestContext;
	public test(i?: number): TestContext | TestContext[] {
		if (i === undefined) {
			return this.getRuleContexts(TestContext);
		} else {
			return this.getRuleContext(i, TestContext);
		}
	}
	public COLON(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.COLON, 0); }
	public sliceop(): SliceopContext | undefined {
		return this.tryGetRuleContext(0, SliceopContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_subscript; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterSubscript) {
			listener.enterSubscript(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitSubscript) {
			listener.exitSubscript(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitSubscript) {
			return visitor.visitSubscript(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class SliceopContext extends ParserRuleContext {
	public COLON(): TerminalNode { return this.getToken(Python3Parser.COLON, 0); }
	public test(): TestContext | undefined {
		return this.tryGetRuleContext(0, TestContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_sliceop; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterSliceop) {
			listener.enterSliceop(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitSliceop) {
			listener.exitSliceop(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitSliceop) {
			return visitor.visitSliceop(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class ExprlistContext extends ParserRuleContext {
	public expr(): ExprContext[];
	public expr(i: number): ExprContext;
	public expr(i?: number): ExprContext | ExprContext[] {
		if (i === undefined) {
			return this.getRuleContexts(ExprContext);
		} else {
			return this.getRuleContext(i, ExprContext);
		}
	}
	public star_expr(): Star_exprContext[];
	public star_expr(i: number): Star_exprContext;
	public star_expr(i?: number): Star_exprContext | Star_exprContext[] {
		if (i === undefined) {
			return this.getRuleContexts(Star_exprContext);
		} else {
			return this.getRuleContext(i, Star_exprContext);
		}
	}
	public COMMA(): TerminalNode[];
	public COMMA(i: number): TerminalNode;
	public COMMA(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.COMMA);
		} else {
			return this.getToken(Python3Parser.COMMA, i);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_exprlist; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterExprlist) {
			listener.enterExprlist(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitExprlist) {
			listener.exitExprlist(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitExprlist) {
			return visitor.visitExprlist(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class TestlistContext extends ParserRuleContext {
	public test(): TestContext[];
	public test(i: number): TestContext;
	public test(i?: number): TestContext | TestContext[] {
		if (i === undefined) {
			return this.getRuleContexts(TestContext);
		} else {
			return this.getRuleContext(i, TestContext);
		}
	}
	public COMMA(): TerminalNode[];
	public COMMA(i: number): TerminalNode;
	public COMMA(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.COMMA);
		} else {
			return this.getToken(Python3Parser.COMMA, i);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_testlist; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterTestlist) {
			listener.enterTestlist(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitTestlist) {
			listener.exitTestlist(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitTestlist) {
			return visitor.visitTestlist(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class DictorsetmakerContext extends ParserRuleContext {
	public test(): TestContext[];
	public test(i: number): TestContext;
	public test(i?: number): TestContext | TestContext[] {
		if (i === undefined) {
			return this.getRuleContexts(TestContext);
		} else {
			return this.getRuleContext(i, TestContext);
		}
	}
	public COLON(): TerminalNode[];
	public COLON(i: number): TerminalNode;
	public COLON(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.COLON);
		} else {
			return this.getToken(Python3Parser.COLON, i);
		}
	}
	public POWER(): TerminalNode[];
	public POWER(i: number): TerminalNode;
	public POWER(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.POWER);
		} else {
			return this.getToken(Python3Parser.POWER, i);
		}
	}
	public expr(): ExprContext[];
	public expr(i: number): ExprContext;
	public expr(i?: number): ExprContext | ExprContext[] {
		if (i === undefined) {
			return this.getRuleContexts(ExprContext);
		} else {
			return this.getRuleContext(i, ExprContext);
		}
	}
	public comp_for(): Comp_forContext | undefined {
		return this.tryGetRuleContext(0, Comp_forContext);
	}
	public star_expr(): Star_exprContext[];
	public star_expr(i: number): Star_exprContext;
	public star_expr(i?: number): Star_exprContext | Star_exprContext[] {
		if (i === undefined) {
			return this.getRuleContexts(Star_exprContext);
		} else {
			return this.getRuleContext(i, Star_exprContext);
		}
	}
	public COMMA(): TerminalNode[];
	public COMMA(i: number): TerminalNode;
	public COMMA(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.COMMA);
		} else {
			return this.getToken(Python3Parser.COMMA, i);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_dictorsetmaker; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterDictorsetmaker) {
			listener.enterDictorsetmaker(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitDictorsetmaker) {
			listener.exitDictorsetmaker(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitDictorsetmaker) {
			return visitor.visitDictorsetmaker(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class ClassdefContext extends ParserRuleContext {
	public CLASS(): TerminalNode { return this.getToken(Python3Parser.CLASS, 0); }
	public NAME(): TerminalNode { return this.getToken(Python3Parser.NAME, 0); }
	public COLON(): TerminalNode { return this.getToken(Python3Parser.COLON, 0); }
	public suite(): SuiteContext {
		return this.getRuleContext(0, SuiteContext);
	}
	public OPEN_PAREN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.OPEN_PAREN, 0); }
	public CLOSE_PAREN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.CLOSE_PAREN, 0); }
	public arglist(): ArglistContext | undefined {
		return this.tryGetRuleContext(0, ArglistContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_classdef; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterClassdef) {
			listener.enterClassdef(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitClassdef) {
			listener.exitClassdef(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitClassdef) {
			return visitor.visitClassdef(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class ArglistContext extends ParserRuleContext {
	public argument(): ArgumentContext[];
	public argument(i: number): ArgumentContext;
	public argument(i?: number): ArgumentContext | ArgumentContext[] {
		if (i === undefined) {
			return this.getRuleContexts(ArgumentContext);
		} else {
			return this.getRuleContext(i, ArgumentContext);
		}
	}
	public COMMA(): TerminalNode[];
	public COMMA(i: number): TerminalNode;
	public COMMA(i?: number): TerminalNode | TerminalNode[] {
		if (i === undefined) {
			return this.getTokens(Python3Parser.COMMA);
		} else {
			return this.getToken(Python3Parser.COMMA, i);
		}
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_arglist; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterArglist) {
			listener.enterArglist(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitArglist) {
			listener.exitArglist(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitArglist) {
			return visitor.visitArglist(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class ArgumentContext extends ParserRuleContext {
	public test(): TestContext[];
	public test(i: number): TestContext;
	public test(i?: number): TestContext | TestContext[] {
		if (i === undefined) {
			return this.getRuleContexts(TestContext);
		} else {
			return this.getRuleContext(i, TestContext);
		}
	}
	public ASSIGN(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.ASSIGN, 0); }
	public POWER(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.POWER, 0); }
	public STAR(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.STAR, 0); }
	public comp_for(): Comp_forContext | undefined {
		return this.tryGetRuleContext(0, Comp_forContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_argument; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterArgument) {
			listener.enterArgument(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitArgument) {
			listener.exitArgument(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitArgument) {
			return visitor.visitArgument(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Comp_iterContext extends ParserRuleContext {
	public comp_for(): Comp_forContext | undefined {
		return this.tryGetRuleContext(0, Comp_forContext);
	}
	public comp_if(): Comp_ifContext | undefined {
		return this.tryGetRuleContext(0, Comp_ifContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_comp_iter; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterComp_iter) {
			listener.enterComp_iter(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitComp_iter) {
			listener.exitComp_iter(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitComp_iter) {
			return visitor.visitComp_iter(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Comp_forContext extends ParserRuleContext {
	public FOR(): TerminalNode { return this.getToken(Python3Parser.FOR, 0); }
	public exprlist(): ExprlistContext {
		return this.getRuleContext(0, ExprlistContext);
	}
	public IN(): TerminalNode { return this.getToken(Python3Parser.IN, 0); }
	public or_test(): Or_testContext {
		return this.getRuleContext(0, Or_testContext);
	}
	public ASYNC(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.ASYNC, 0); }
	public comp_iter(): Comp_iterContext | undefined {
		return this.tryGetRuleContext(0, Comp_iterContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_comp_for; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterComp_for) {
			listener.enterComp_for(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitComp_for) {
			listener.exitComp_for(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitComp_for) {
			return visitor.visitComp_for(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Comp_ifContext extends ParserRuleContext {
	public IF(): TerminalNode { return this.getToken(Python3Parser.IF, 0); }
	public test_nocond(): Test_nocondContext {
		return this.getRuleContext(0, Test_nocondContext);
	}
	public comp_iter(): Comp_iterContext | undefined {
		return this.tryGetRuleContext(0, Comp_iterContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_comp_if; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterComp_if) {
			listener.enterComp_if(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitComp_if) {
			listener.exitComp_if(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitComp_if) {
			return visitor.visitComp_if(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Encoding_declContext extends ParserRuleContext {
	public NAME(): TerminalNode { return this.getToken(Python3Parser.NAME, 0); }
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_encoding_decl; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterEncoding_decl) {
			listener.enterEncoding_decl(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitEncoding_decl) {
			listener.exitEncoding_decl(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitEncoding_decl) {
			return visitor.visitEncoding_decl(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Yield_exprContext extends ParserRuleContext {
	public YIELD(): TerminalNode { return this.getToken(Python3Parser.YIELD, 0); }
	public yield_arg(): Yield_argContext | undefined {
		return this.tryGetRuleContext(0, Yield_argContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_yield_expr; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterYield_expr) {
			listener.enterYield_expr(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitYield_expr) {
			listener.exitYield_expr(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitYield_expr) {
			return visitor.visitYield_expr(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


// tslint:disable-next-line: class-name
export class Yield_argContext extends ParserRuleContext {
	public FROM(): TerminalNode | undefined { return this.tryGetToken(Python3Parser.FROM, 0); }
	public test(): TestContext | undefined {
		return this.tryGetRuleContext(0, TestContext);
	}
	public testlist(): TestlistContext | undefined {
		return this.tryGetRuleContext(0, TestlistContext);
	}
	constructor(parent: ParserRuleContext | undefined, invokingState: number) {
		super(parent, invokingState);
	}
	public override get ruleIndex(): number { return Python3Parser.RULE_yield_arg; }
	public override enterRule(listener: Python3Listener): void {
		if (listener.enterYield_arg) {
			listener.enterYield_arg(this);
		}
	}
	public override exitRule(listener: Python3Listener): void {
		if (listener.exitYield_arg) {
			listener.exitYield_arg(this);
		}
	}
	public override accept<Result>(visitor: Python3Visitor<Result>): Result {
		if (visitor.visitYield_arg) {
			return visitor.visitYield_arg(this);
		} else {
			return visitor.visitChildren(this);
		}
	}
}


